// The MCP tools against the REST contract, without a transport (`mcpStdio.test.ts` has the stdio
// evidence). Each tool's curated arguments are checked three ways: that each lands where the table
// below says (the path, the query or the body of the REST request it makes), that the REST field it
// names exists and accepts the kind the tool advertises, and that the requests the tools make get
// answers that meet the contract. Where a tool and its REST request differ, the difference is named
// here with its reason, so a change to either side fails until someone reviews the adapter: a
// requiredness, a nullability or a field the tool leaves out is a difference; a field the REST request
// stops accepting is a disagreement. A tool keeps its raw arguments (CF5), so the adapters' forwarding
// and exceptions are checked as they are, not as the advertisements would have them.

import { describe, expect, it } from 'vitest';
import * as z from 'zod';
import { app } from '../../src/index.js';
import {
  advertisedTools,
  callMcpTool,
  deliverMcpCall,
  errorResult,
  mcpInputSchema,
  mcpTools,
  textResult,
  type ApiCaller,
} from '../../src/lib/mcpTools.js';
import { contractOperations, contractSchemas, createContractDocument } from '../../src/schemas/openapi.js';
import type { Operation } from '../../src/schemas/openapi.js';
import { documentValidator } from '../../../tools/api-contracts/document.js';
import { createCompatibilityFixture } from './compatibilityHarness.js';
import { assertResponse, document } from './contractResponses.js';
import { connect } from '../http.js';

const toolNamed = (name: string) => mcpTools.find(tool => tool.name === name)!;
// An argument's advertised kind and values. A nullable enumeration is advertised as a choice of its values or
// null, so its kind is the first branch that isn't null.
type Property = { type?: string; enum?: string[]; anyOf?: Property[] };
const kindOf = (property: Property) => property.anyOf?.find(branch => branch.type !== 'null') ?? property;

// ── Where each tool's arguments go ──
type Target =
  | { in: 'path'; name: string }
  | { in: 'query' | 'body'; schema: string; name: string }
  // A type is given by name or ID and looked up, so the body carries the ID that was found.
  | { in: 'lookup'; schema: string; name: string };
type Mapping = { operation: string; args: Record<string, Target> };

const path = (name = 'id'): Target => ({ in: 'path', name });
const body = (schema: string, name: string): Target => ({ in: 'body', schema, name });
const mappings: Record<string, Mapping> = {
  list_projects: { operation: 'get /api/projects', args: {} },
  list_workflows: {
    operation: 'get /api/workflows',
    args: { project_id: { in: 'query', schema: 'WorkflowQuery', name: 'projectId' } },
  },
  get_workflow: { operation: 'get /api/workflows/{id}', args: { workflow_id: path() } },
  list_workflow_items: { operation: 'get /api/workflows/{id}/items', args: { workflow_id: path() } },
  get_item: { operation: 'get /api/items/{id}', args: { item_id: path() } },
  create_item: {
    operation: 'post /api/items',
    args: {
      title: body('ItemCreate', 'title'),
      project_id: body('ItemCreate', 'projectId'),
      workphase_id: body('ItemCreate', 'workphaseId'),
      status: body('ItemCreate', 'status'),
      type: { in: 'lookup', schema: 'ItemCreate', name: 'type' },
      description: body('ItemCreate', 'description'),
      parent_id: body('ItemCreate', 'parentId'),
      is_attached: body('ItemCreate', 'isAttached'),
      tracking_mode: body('ItemCreate', 'trackingMode'),
      anchor_id: body('ItemCreate', 'anchorId'),
      side: body('ItemCreate', 'side'),
    },
  },
  update_item: {
    operation: 'put /api/items/{id}',
    args: {
      item_id: path(),
      title: body('ItemUpdate', 'title'),
      description: body('ItemUpdate', 'description'),
      parent_id: body('ItemUpdate', 'parentId'),
      is_attached: body('ItemUpdate', 'isAttached'),
      status: body('ItemUpdate', 'status'),
      workphase_id: body('ItemUpdate', 'workphaseId'),
      tracking_mode: body('ItemUpdate', 'trackingMode'),
    },
  },
  move_item: {
    operation: 'patch /api/items/{id}/move',
    args: {
      item_id: path(),
      workphase_id: body('ItemMoveFields', 'workphaseId'),
      status: body('ItemMoveFields', 'status'),
      tracking_mode: body('ItemMoveFields', 'trackingMode'),
      anchor_id: body('ItemMoveFields', 'anchorId'),
      side: body('ItemMoveFields', 'side'),
    },
  },
  add_item_comment: {
    operation: 'post /api/items/{id}/comments',
    args: { item_id: path(), content: body('CommentCreate', 'content') },
  },
};
// A create's type lookup is its own request, to the item type list.
const lookupOperation = 'get /api/item-types';

// ── The differences between a tool and its REST request, and why they stand ──
// A field the REST schema leaves unknown claims no kind: it is skipped for kind and nullability, though its
// requiredness is still compared. No mapped field is one today.
const documented = {
  // None stands: every field of a tool is optional where its REST request's is.
  requiredness: {} as Record<string, string>,
  // None stands: every field whose REST request takes null advertises it (OQ23), so a tool that disagrees fails
  // here until its difference is named.
  nullability: {} as Record<string, string>,
  exposure: {
    ItemCreate: ['agentId', 'assigneeType'],
    ItemUpdate: ['agentId', 'assigneeType'],
    ItemMoveFields: ['isAttached', 'parentId', 'position'],
    CommentCreate: [],
    WorkflowQuery: [],
  } as Record<string, string[]>,
};

type RestSchemas = Record<string, z.ZodType>;
const shapeOf = (schemas: RestSchemas, name: string) => (schemas[name] as z.ZodObject | undefined)?.shape;
const isOpen = (field: z.ZodType) => field.safeParse(7).success && field.safeParse({}).success;

/** What disagrees, and what differs, between every tool's mapped arguments and the REST requests they name. */
function compare(schemas: RestSchemas, operations: readonly Operation[]) {
  const problems: string[] = [];
  // Requiredness is what the generated document says, which is what consumers read; a field left `z.unknown()`
  // can be required there where its schema alone would accept a missing value.
  const components = createContractDocument(operations, schemas).components.schemas as Record<
    string,
    { required?: string[] }
  >;
  const differences = { requiredness: [] as string[], nullability: [] as string[] };
  const exposed: Record<string, Set<string>> = {};
  for (const [name, mapping] of Object.entries(mappings)) {
    const tool = toolNamed(name);
    const advertised = mcpInputSchema(tool);
    const operation = operations.find(o => `${o.method} ${o.path}` === mapping.operation);
    if (!operation) {
      problems.push(`${name}: ${mapping.operation} is not in the contract`);
      continue;
    }
    for (const [arg, target] of Object.entries(mapping.args)) {
      const where = `${name}.${arg}`;
      if (target.in === 'path') {
        if (!operation.parameters.some(p => p.in === 'path' && p.name === target.name))
          problems.push(`${where}: ${mapping.operation} has no path parameter ${target.name}`);
        continue;
      }
      const shape = shapeOf(schemas, target.schema);
      const field = shape?.[target.name] as z.ZodType | undefined;
      if (!field) {
        problems.push(`${where}: ${target.schema} has no field ${target.name}`);
        continue;
      }
      (exposed[target.schema] ??= new Set()).add(target.name);
      const required = (advertised.required as string[]).includes(arg);
      if (required !== (components[target.schema].required ?? []).includes(target.name))
        differences.requiredness.push(where);
      if (isOpen(field)) continue;
      const kinded = kindOf((advertised.properties as Record<string, Property>)[arg]);
      const kind = kinded.type;
      // A value the advertisement allows: an enumerated field's first value, `true` for a flag, and a string for
      // the rest.
      const sample = kind === 'boolean' ? true : (kinded.enum?.[0] ?? 'sample');
      if (!field.safeParse(sample).success)
        problems.push(`${where}: ${target.schema}.${target.name} refuses a ${kind}`);
      if (field.safeParse(null).success && !(tool.input.shape[arg] as z.ZodType).safeParse(null).success)
        differences.nullability.push(where);
    }
  }
  const exposure = Object.fromEntries(
    Object.entries(exposed).map(([schema, mapped]) => [
      schema,
      Object.keys(shapeOf(schemas, schema) ?? {})
        .filter(field => !mapped.has(field))
        .sort(),
    ]),
  );
  return { problems, differences, exposure };
}

describe('the tools agree with the REST contract', () => {
  it('names a REST field that accepts what each argument advertises, and the differences are the documented ones', () => {
    const { problems, differences, exposure } = compare(contractSchemas, contractOperations);
    expect(problems).toEqual([]);
    expect(differences.requiredness.sort()).toEqual(Object.keys(documented.requiredness).sort());
    expect(differences.nullability.sort()).toEqual(Object.keys(documented.nullability).sort());
    expect(exposure).toEqual(documented.exposure);
  });

  it('every mapped operation, and the lookup, is a registered one', () => {
    const registered = contractOperations.map(o => `${o.method} ${o.path}`);
    for (const mapping of Object.values(mappings)) expect(registered).toContain(mapping.operation);
    expect(registered).toContain(lookupOperation);
    expect(Object.keys(mappings)).toEqual(mcpTools.map(tool => tool.name));
  });

  // Positive controls: each way the REST side can move away from a tool fails this comparison, naming it.
  it('fails when REST stops accepting the kind a tool advertises', () => {
    const narrowed = contractSchemas.ItemUpdate.extend({ isAttached: z.number().optional() });
    expect(compare({ ...contractSchemas, ItemUpdate: narrowed }, contractOperations).problems).toEqual([
      'update_item.is_attached: ItemUpdate.isAttached refuses a boolean',
    ]);
  });

  it('fails when REST renames or drops a mapped field', () => {
    const { workphaseId, ...rest } = (contractSchemas.ItemMoveFields as z.ZodObject).shape;
    void workphaseId;
    const dropped = z.looseObject(rest);
    expect(compare({ ...contractSchemas, ItemMoveFields: dropped }, contractOperations).problems).toEqual([
      'move_item.workphase_id: ItemMoveFields has no field workphaseId',
    ]);
  });

  it('shows a requiredness, a nullability or an exposure that REST changes', () => {
    const required = contractSchemas.ItemUpdate.extend({ isAttached: z.boolean() });
    expect(
      compare({ ...contractSchemas, ItemUpdate: required }, contractOperations).differences.requiredness,
    ).toContain('update_item.is_attached');
    const nullable = contractSchemas.ItemUpdate.extend({ isAttached: z.boolean().nullable().optional() });
    expect(compare({ ...contractSchemas, ItemUpdate: nullable }, contractOperations).differences.nullability).toContain(
      'update_item.is_attached',
    );
    const wider = contractSchemas.ItemUpdate.extend({ labels: z.array(z.string()).optional() });
    expect(compare({ ...contractSchemas, ItemUpdate: wider }, contractOperations).exposure.ItemUpdate).toEqual([
      'agentId',
      'assigneeType',
      'labels',
    ]);
  });

  it('fails when REST renames the path parameter a tool fills', () => {
    const renamed = contractOperations.map(operation =>
      operation.path === '/api/items/{id}' && operation.method === 'get'
        ? { ...operation, path: '/api/items/{itemId}', parameters: [{ ...operation.parameters[0], name: 'itemId' }] }
        : operation,
    );
    expect(compare(contractSchemas, renamed).problems).toEqual([
      'get_item: get /api/items/{id} is not in the contract',
    ]);
  });
});

// ── What each tool sends ──
type Recorded = { path: string; method: string; body?: Record<string, unknown> };
function recorder() {
  const requests: Recorded[] = [];
  const api: ApiCaller = async (requestPath, options) => {
    requests.push({
      path: requestPath,
      method: options?.method ?? 'GET',
      ...(options?.body === undefined ? {} : { body: JSON.parse(String(options.body)) }),
    });
    return requestPath === '/item-types' ? [{ id: 'type-id', name: 'Sentinel Type' }] : {};
  };
  return { requests, api };
}

// A value for each argument that its destination can't mistake for another's: a path value that needs
// escaping, a distinct string for the rest, `true` for a flag, and an enumerated field's first value.
function sentinels(name: string) {
  const properties = mcpInputSchema(toolNamed(name)).properties as Record<string, Property>;
  return Object.fromEntries(
    Object.entries(properties).map(([arg, property]) => {
      const { type, enum: values } = kindOf(property);
      return [
        arg,
        type === 'boolean'
          ? true
          : values
            ? values[0]
            : arg === 'type'
              ? 'sentinel TYPE'
              : mappings[name].args[arg]?.in === 'path'
                ? 'a/b?c#d'
                : `value-of-${arg}`,
      ];
    }),
  );
}

describe('each tool sends its arguments where the table says', () => {
  for (const [name, mapping] of Object.entries(mappings)) {
    it(`${name}: every argument lands in its REST path, query or body`, async () => {
      const args = sentinels(name);
      const { requests, api } = recorder();
      await callMcpTool(name, args, api);
      const sent = requests.at(-1)!;
      const [method, template] = mapping.operation.split(' ');
      expect(sent.method).toBe(method.toUpperCase());
      expect(requests.filter(r => r.path === '/item-types')).toHaveLength(name === 'create_item' ? 1 : 0);
      let expectedPath = template.replace(/^\/api/, '');
      const query: string[] = [];
      const expectedBody: Record<string, unknown> = {};
      for (const [arg, target] of Object.entries(mapping.args)) {
        if (target.in === 'path')
          expectedPath = expectedPath.replace(`{${target.name}}`, encodeURIComponent(String(args[arg])));
        else if (target.in === 'query') query.push(`${target.name}=${encodeURIComponent(String(args[arg]))}`);
        else expectedBody[target.name] = target.in === 'lookup' ? 'type-id' : args[arg];
      }
      expect(sent.path).toBe(query.length ? `${expectedPath}?${query.join('&')}` : expectedPath);
      if (Object.keys(expectedBody).length || sent.body) expect(sent.body).toEqual(expectedBody);
    });
  }

  it('what each write sends meets its REST request schema', async () => {
    const requestSchema: Record<string, string> = {
      create_item: 'ItemCreate',
      update_item: 'ItemUpdate',
      move_item: 'ItemMove',
      add_item_comment: 'CommentCreate',
    };
    for (const [name, schema] of Object.entries(requestSchema)) {
      const { requests, api } = recorder();
      await callMcpTool(name, sentinels(name), api);
      expect(documentValidator(document, schema)(requests.at(-1)!.body), name).toBe(true);
    }
  });
});

// ── Forwarding ──
// The advertisements say what a caller should send. The adapters forward what they're given, and the REST
// answer decides, so each edge is shown here as it is.
describe('the adapters forward raw arguments and keep their exceptions', () => {
  const sent = async (name: string, args: Record<string, unknown> | undefined) => {
    const { requests, api } = recorder();
    await callMcpTool(name, args, api);
    return requests;
  };

  it('a value the advertisement does not allow is still sent', async () => {
    expect(await sent('create_item', { title: 7, project_id: 8, is_attached: 'yes' })).toEqual([
      { path: '/items', method: 'POST', body: { title: 7, type: null, projectId: 8, isAttached: 'yes' } },
    ]);
    // A type that isn't a string is not looked up, so there is no lookup request and the API refuses it.
    expect(await sent('create_item', { title: 'T', type: 7 })).toEqual([
      { path: '/items', method: 'POST', body: { title: 'T', type: 7 } },
    ]);
    expect(await sent('move_item', { item_id: 'a/b', workphase_id: null })).toEqual([
      { path: '/items/a%2Fb/move', method: 'PATCH', body: { workphaseId: null } },
    ]);
    expect(await sent('get_item', { item_id: 7 })).toEqual([{ path: '/items/7', method: 'GET' }]);
  });

  it("an argument left out is not sent, except create_item's type, which goes as null; a null is sent", async () => {
    expect(await sent('update_item', { item_id: 'x' })).toEqual([{ path: '/items/x', method: 'PUT', body: {} }]);
    expect(await sent('update_item', { item_id: 'x', parent_id: null, description: null })).toEqual([
      { path: '/items/x', method: 'PUT', body: { parentId: null, description: null } },
    ]);
    expect(await sent('create_item', { title: 'T' })).toEqual([
      { path: '/items', method: 'POST', body: { title: 'T', type: null } },
    ]);
    expect(await sent('list_workflows', {})).toEqual([{ path: '/workflows', method: 'GET' }]);
    expect(await sent('list_workflows', { project_id: null })).toEqual([{ path: '/workflows', method: 'GET' }]);
  });

  // An argument that is present is forwarded, whatever it holds, so the API's answer reaches the agent: an empty
  // type is not looked up and not dropped, and a project filter of `''` or `0` is still a filter.
  it('an empty or zero argument is forwarded, not dropped', async () => {
    expect(await sent('create_item', { title: 'T', type: '' })).toEqual([
      { path: '/items', method: 'POST', body: { title: 'T', type: '' } },
    ]);
    expect(await sent('list_workflows', { project_id: '' })).toEqual([
      { path: '/workflows?projectId=', method: 'GET' },
    ]);
    expect(await sent('list_workflows', { project_id: 0 })).toEqual([
      { path: '/workflows?projectId=0', method: 'GET' },
    ]);
  });

  it('an id is escaped into its path segment or query', async () => {
    expect(await sent('get_workflow', { workflow_id: 'a/b?c#d' })).toEqual([
      { path: '/workflows/a%2Fb%3Fc%23d', method: 'GET' },
    ]);
    expect(await sent('list_workflows', { project_id: 'a&b=c' })).toEqual([
      { path: '/workflows?projectId=a%26b%3Dc', method: 'GET' },
    ]);
    // A name that only contains dots is an ordinary id.
    expect(await sent('get_workflow', { workflow_id: '...' })).toEqual([{ path: '/workflows/...', method: 'GET' }]);
    expect(await sent('get_workflow', { workflow_id: 'a.b' })).toEqual([{ path: '/workflows/a.b', method: 'GET' }]);
  });

  // OQ7: a `.` or `..` would be the collection or its parent in the request path, so the call throws before any
  // request is made, and delivery turns the throw into the tool's error result.
  it('an id of "." or ".." is refused before any request (OQ7)', async () => {
    const calls: Array<[string, Record<string, unknown>]> = [
      ['get_workflow', { workflow_id: '.' }],
      ['get_workflow', { workflow_id: '..' }],
      ['get_item', { item_id: '.' }],
      ['update_item', { item_id: '..', title: 'T' }],
      ['move_item', { item_id: '.', workphase_id: 'x' }],
      ['add_item_comment', { item_id: '..', content: 'C' }],
      ['list_workflows', { project_id: '.' }],
    ];
    for (const [name, args] of calls) {
      const { requests, api } = recorder();
      const id = String(Object.values(args)[0]);
      await expect(callMcpTool(name, args, api), name).rejects.toThrow(
        `Invalid id "${id}": an id can't be "." or ".."`,
      );
      expect(requests, name).toEqual([]);
    }
    const { requests, api } = recorder();
    expect(await deliverMcpCall('get_workflow', { workflow_id: '.' }, api)).toEqual({
      content: [{ type: 'text', text: 'Error: Invalid id ".": an id can\'t be "." or ".."' }],
      isError: true,
    });
    expect(requests).toEqual([]);
  });

  it('a type is looked up by name in any case or by ID, and the item types are listed for it', async () => {
    for (const type of ['sentinel type', 'SENTINEL TYPE', 'type-id']) {
      const requests = await sent('create_item', { title: 'T', type });
      expect(requests.map(r => r.path)).toEqual(['/item-types', '/items']);
      expect(requests[1].body).toEqual({ title: 'T', type: 'type-id' });
    }
    await expect(sent('create_item', { title: 'T', type: 'Nope' })).rejects.toThrow(
      'Unknown item type: "Nope". Available: Sentinel Type',
    );
  });

  // OQ24: an exact ID is matched before any name, wherever the two sit in the list, and names still match in any case.
  it('an exact ID wins over a type whose name is that ID', async () => {
    const itemTypes = [
      { id: 'type-a', name: 'type-b' },
      { id: 'type-b', name: 'Task' },
    ];
    const typeSent = async (type: string) => {
      const requests: Array<Record<string, unknown> | undefined> = [];
      const api: ApiCaller = async (requestPath, options) => {
        if (requestPath === '/item-types') return itemTypes;
        requests.push(options?.body === undefined ? undefined : JSON.parse(String(options.body)));
        return {};
      };
      await callMcpTool('create_item', { title: 'T', type }, api);
      return requests[0]?.type;
    };
    expect(await typeSent('type-b')).toBe('type-b');
    expect(await typeSent('type-a')).toBe('type-a');
    expect(await typeSent('TYPE-B')).toBe('type-a');
    expect(await typeSent('TASK')).toBe('type-b');
  });

  it('a call without arguments throws the TypeError of the first one it reads', async () => {
    const reads: Record<string, string> = {
      get_workflow: 'workflow_id',
      list_workflow_items: 'workflow_id',
      get_item: 'item_id',
      create_item: 'type',
      update_item: 'title',
      move_item: 'item_id',
      add_item_comment: 'item_id',
    };
    for (const [name, argument] of Object.entries(reads)) {
      await expect(
        callMcpTool(name, undefined, async () => ({})),
        name,
      ).rejects.toThrow(new TypeError(`Cannot read properties of undefined (reading '${argument}')`));
    }
    // The two tools that read none have nothing to throw.
    await expect(callMcpTool('list_projects', undefined, async () => ({}))).resolves.toBeDefined();
    await expect(callMcpTool('list_workflows', undefined, async () => ({}))).resolves.toBeDefined();
  });

  it('a name that is not advertised throws, and delivery turns every throw into an error result', async () => {
    await expect(callMcpTool('nope', {}, async () => ({}))).rejects.toThrow('Unknown tool: nope');
    expect(await deliverMcpCall('nope', {}, async () => ({}))).toEqual(errorResult(new Error('Unknown tool: nope')));
    expect(await deliverMcpCall('get_item', undefined, async () => ({}))).toEqual({
      content: [{ type: 'text', text: "Error: Cannot read properties of undefined (reading 'item_id')" }],
      isError: true,
    });
    // A thrown value that is not an Error is delivered as its text.
    expect(await deliverMcpCall('get_item', { item_id: 'x' }, async () => Promise.reject('plain'))).toEqual({
      content: [{ type: 'text', text: 'Error: plain' }],
      isError: true,
    });
  });
});

// ── Advertisements and results ──
describe('the advertisements and the result shape', () => {
  it('keeps the advertised names, requiredness, descriptions and open unknown-field policy', () => {
    const item_id = { type: 'string', description: 'The item ID' };
    expect(mcpInputSchema(toolNamed('get_item'))).toEqual({
      type: 'object',
      properties: { item_id },
      required: ['item_id'],
    });
    expect(mcpInputSchema(toolNamed('move_item'))).toEqual({
      type: 'object',
      // Only the item is required: a move names at least one more thing, which the REST move checks
      // (wiki item-positioning §2.2). A null workphase is allowed, and names none, as a null anchor or side does.
      properties: {
        item_id,
        workphase_id: { type: ['string', 'null'], description: 'Target workphase ID; null names none.' },
        status: {
          type: 'string',
          enum: ['backlog', 'active', 'done'],
          description: 'Target status: backlog, active or done.',
        },
        tracking_mode: {
          type: 'string',
          enum: ['quick', 'workflow'],
          description:
            "quick or workflow: the item's saved tracking. Left out, it is kept, except that naming a workphase saves workflow. Changed to quick, a Free Active item holds no workphase; changed to workflow, it is filed in its workflow's first workphase, or in the workphase_id this call names. An attached item keeps the choice for when it is detached. quick with a workphase_id is refused, and so is workflow for an item saved as quick whose project uses no workflow with a workphase; workflow for an item already saved as workflow changes nothing and is accepted.",
        },
        anchor_id: { type: ['string', 'null'], description: 'The item to place this one beside. Needs side.' },
        side: {
          anyOf: [{ type: 'string', enum: ['before', 'after'] }, { type: 'null' }],
          description:
            "before or after: which side of anchor_id, or with no anchor_id, the start or end of the item's whole order.",
        },
      },
      required: ['item_id'],
    });
    // A tool with nothing required still advertises an empty list, and none allows no unknown property.
    expect(mcpInputSchema(toolNamed('list_projects'))).toEqual({ type: 'object', properties: {}, required: [] });
    for (const { inputSchema } of advertisedTools()) expect(inputSchema).not.toHaveProperty('additionalProperties');
  });

  it('answers every call with one text block, and an error with the same block flagged', () => {
    expect(textResult('hello')).toEqual({ content: [{ type: 'text', text: 'hello' }] });
    expect(errorResult(new Error('boom'))).toEqual({ content: [{ type: 'text', text: 'Error: boom' }], isError: true });
  });
});

// ── Against the real routes ──
// Every request the tools make is sent to the real application and its answer checked against the contract,
// the 404 of a missing target included, so the tools are shown to build requests the routes accept and to read
// answers of the shape the contract says.
describe('the tools against the integrated endpoints', () => {
  const httpApi: ApiCaller = async (requestPath, options) => {
    const method = (options?.method ?? 'GET').toLowerCase() as 'get' | 'post' | 'put' | 'patch' | 'delete';
    let call = connect(app)[method](`/api${requestPath}`);
    if (options?.body !== undefined) call = call.set('Content-Type', 'application/json').send(String(options.body));
    const response = await call;
    assertResponse(method, `/api${requestPath}`, response.status, response.body, response.text);
    if (response.status >= 400) throw new Error(response.body.error ?? `API error ${response.status}`);
    return response.status === 204 ? null : response.body;
  };
  const text = (result: Awaited<ReturnType<typeof callMcpTool>>) => result.content[0].text;

  it('lists, reads, creates, updates, moves and comments through the routes', async () => {
    const { ids } = await createCompatibilityFixture();
    const projects = JSON.parse(text(await callMcpTool('list_projects', undefined, httpApi)));
    expect(projects.map((p: { id: string }) => p.id)).toContain(ids.project);
    const own = JSON.parse(text(await callMcpTool('list_workflows', { project_id: ids.project }, httpApi)));
    expect(own.map((w: { id: string }) => w.id)).toEqual([ids.workflow]);
    const every = JSON.parse(text(await callMcpTool('list_workflows', {}, httpApi)));
    expect(every.length).toBeGreaterThan(own.length);
    const workflow = JSON.parse(text(await callMcpTool('get_workflow', { workflow_id: ids.workflow }, httpApi)));
    expect(workflow.workphases.map((p: { id: string }) => p.id)).toEqual([ids.todo, ids.active, ids.done]);

    const created = await callMcpTool(
      'create_item',
      { title: 'From a tool', project_id: ids.project, workphase_id: ids.todo, type: 'fixture TYPE' },
      httpApi,
    );
    expect(text(created)).toMatch(/^Created item: /);
    const item = JSON.parse(text(created).replace('Created item: ', ''));
    expect(item).toMatchObject({ title: 'From a tool', type: ids.itemType, workphaseId: ids.todo });
    const updated = await callMcpTool(
      'update_item',
      { item_id: item.id, title: 'Renamed', description: 'Notes' },
      httpApi,
    );
    expect(JSON.parse(text(updated).replace('Updated item: ', ''))).toMatchObject({
      title: 'Renamed',
      description: 'Notes',
    });
    const moved = text(await callMcpTool('move_item', { item_id: item.id, workphase_id: ids.active }, httpApi));
    expect(JSON.parse(moved.replace('Moved item: ', ''))).toMatchObject({ id: item.id, workphaseId: ids.active });
    // A move may name only a status.
    const completed = text(await callMcpTool('move_item', { item_id: item.id, status: 'done' }, httpApi));
    expect(JSON.parse(completed.replace('Moved item: ', ''))).toMatchObject({
      status: 'done',
      workphaseId: null,
      position: null,
    });
    const listed = JSON.parse(text(await callMcpTool('list_workflow_items', { workflow_id: ids.workflow }, httpApi)));
    expect(listed.map((row: { id: string }) => row.id)).toContain(item.id);
    expect(text(await callMcpTool('add_item_comment', { item_id: item.id, content: 'A note' }, httpApi))).toBe(
      `Comment added to item ${item.id}`,
    );
    const detail = JSON.parse(text(await callMcpTool('get_item', { item_id: item.id }, httpApi)));
    expect(detail).toMatchObject({ status: 'done', effectiveWorkflowId: ids.workflow });
    expect(detail.activity.map((a: { content: string }) => a.content)).toContain('A note');
  });

  it('delivers the error of a missing target and of a refused request, with the answers meeting the contract', async () => {
    const { ids } = await createCompatibilityFixture();
    expect(await deliverMcpCall('get_item', { item_id: 'missing' }, httpApi)).toEqual({
      content: [{ type: 'text', text: 'Error: Item not found' }],
      isError: true,
    });
    expect(await deliverMcpCall('add_item_comment', { item_id: ids.movingItem }, httpApi)).toEqual({
      content: [{ type: 'text', text: 'Error: content is required' }],
      isError: true,
    });
    expect(await deliverMcpCall('create_item', { title: 'T', type: 'Nope' }, httpApi)).toMatchObject({ isError: true });
  });
});
