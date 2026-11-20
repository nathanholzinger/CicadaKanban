import { readFile } from 'node:fs/promises';
import express from 'express';
import { describe, expect, it, vi } from 'vitest';
import { app } from '../../src/index.js';
import { resetTestDb } from '../../src/db/resetTestDb.js';
import { callMcpItemTool, mcpItemInputSchema } from '../../src/lib/mcpItemTools.js';
import { contractSchemas } from '../../src/schemas/openapi.js';
import { compatibilityCases, type FixtureIds } from './compatibilityCases.js';
import { itemWriteCases } from './itemWriteCases.js';
import { projectWriteCases } from './projectWriteCases.js';
import { workflowCases } from './workflowCases.js';
import { workphaseCases } from './workphaseCases.js';
import { boardCases } from './boardCases.js';
import { columnCases } from './columnCases.js';
import { createCompatibilityFixture, runCompatibilityCase } from './compatibilityHarness.js';
import { documentValidator } from '../../../tools/api-contracts/document.js';
import { assertCurrentArtifact, renderContractArtifacts } from '../../../tools/api-contracts/artifacts.js';
import { responseAssertion } from '../../../tools/api-contracts/responses.js';
import { assertResponse, document } from './contractResponses.js';
import { connect } from '../http.js';

// The corpora of the writes whose request bodies the document describes, and every corpus whose routes it registers.
const writeCases = [
  ...itemWriteCases,
  ...projectWriteCases,
  ...workflowCases,
  ...workphaseCases,
  ...boardCases,
  ...columnCases,
];
const allCases = [...compatibilityCases, ...writeCases];

// The registration a request path stands for, worked out from the fixture's own ids and the spellings
// the cases use for a missing row, so it never reads the document it checks and names no resource.
function scopeOf(path: string, ids: FixtureIds) {
  const rowIds = new Set<string>([...Object.values(ids), 'missing', 'not-a-uuid']);
  return path
    .split('?')[0]
    .split('/')
    .map(segment => (rowIds.has(segment) ? '{id}' : segment))
    .join('/');
}

function assertContractRegistration(paths: typeof document.paths, scope: Set<string>) {
  for (const entry of scope) {
    const [method, path] = entry.split(' ');
    if (!paths[path]?.[method]) throw new Error(`Missing contract registration: ${entry}`);
  }
  expect(
    Object.entries(paths)
      .flatMap(([path, methods]) => Object.keys(methods).map(method => `${method} ${path}`))
      .sort(),
  ).toEqual([...scope].sort());
}

describe('integrated HTTP contract', () => {
  it('generated request components agree with the runtime schemas on characterized wire inputs', async () => {
    const fixture = await createCompatibilityFixture();
    const moves = {
      ItemMove: documentValidator(document, 'ItemMove'),
      ProjectMove: documentValidator(document, 'ProjectMove'),
    };
    for (const example of compatibilityCases.filter(example => example.method === 'patch' && example.body)) {
      const name = example.path(fixture.ids).startsWith('/api/items/') ? 'ItemMove' : 'ProjectMove';
      const body = example.body!(fixture.ids);
      expect(moves[name](body), example.name).toBe(contractSchemas[name].safeParse(body).success);
    }
    // A write's body agrees too, whatever the route then does with it.
    const writes = {
      ItemCreate: documentValidator(document, 'ItemCreate'),
      ItemUpdate: documentValidator(document, 'ItemUpdate'),
      CommentCreate: documentValidator(document, 'CommentCreate'),
      ProjectCreate: documentValidator(document, 'ProjectCreate'),
      ProjectUpdate: documentValidator(document, 'ProjectUpdate'),
      WorkflowCreate: documentValidator(document, 'WorkflowCreate'),
      WorkflowUpdate: documentValidator(document, 'WorkflowUpdate'),
      WorkphaseCreate: documentValidator(document, 'WorkphaseCreate'),
      WorkphaseUpdate: documentValidator(document, 'WorkphaseUpdate'),
      WorkphaseReorder: documentValidator(document, 'WorkphaseReorder'),
      BoardCreate: documentValidator(document, 'BoardCreate'),
      BoardUpdate: documentValidator(document, 'BoardUpdate'),
      ColumnCreate: documentValidator(document, 'ColumnCreate'),
      ColumnUpdate: documentValidator(document, 'ColumnUpdate'),
      ColumnReorder: documentValidator(document, 'ColumnReorder'),
    };
    const requestSchema = (path: string, method: string) => {
      if (path.startsWith('/api/projects')) return method === 'put' ? 'ProjectUpdate' : 'ProjectCreate';
      if (path.startsWith('/api/workflows')) return method === 'put' ? 'WorkflowUpdate' : 'WorkflowCreate';
      if (path.endsWith('/workphases/reorder')) return 'WorkphaseReorder';
      if (path.startsWith('/api/workphases')) return method === 'put' ? 'WorkphaseUpdate' : 'WorkphaseCreate';
      if (path.startsWith('/api/boards')) return method === 'put' ? 'BoardUpdate' : 'BoardCreate';
      if (path.endsWith('/columns/reorder')) return 'ColumnReorder';
      if (path.startsWith('/api/columns')) return method === 'put' ? 'ColumnUpdate' : 'ColumnCreate';
      if (path.endsWith('/comments')) return 'CommentCreate';
      return method === 'put' ? 'ItemUpdate' : 'ItemCreate';
    };
    for (const example of writeCases.filter(example => example.body)) {
      const name = requestSchema(example.path(fixture.ids), example.method);
      const body = example.body!(fixture.ids);
      expect(writes[name](body), example.name).toBe(contractSchemas[name].safeParse(body).success);
    }
    const query = documentValidator(document, 'WorkflowQuery');
    for (const projectId of [undefined, '', fixture.ids.project, [fixture.ids.project, 'missing'], null, 7, {}]) {
      const body = projectId === undefined ? {} : { projectId };
      expect(query(body)).toBe(contractSchemas.WorkflowQuery.safeParse(body).success);
    }
    const boardQuery = documentValidator(document, 'BoardQuery');
    for (const workflowId of [undefined, '', fixture.ids.workflow, [fixture.ids.workflow, 'missing'], null, 7, {}]) {
      const body = workflowId === undefined ? {} : { workflowId };
      expect(boardQuery(body)).toBe(contractSchemas.BoardQuery.safeParse(body).success);
    }
  });

  it('all characterized responses meet both contracts, reusing only unchanged fixture state', async () => {
    let fixture: Awaited<ReturnType<typeof createCompatibilityFixture>> | undefined;
    let variant: string | undefined;
    const disclosed = { items: [] as string[], projects: [] as string[] };
    for (const example of allCases) {
      const nextVariant = example.fixture ?? 'ordinary';
      if (!fixture || variant !== nextVariant) {
        vi.restoreAllMocks();
        resetTestDb();
        fixture = await createCompatibilityFixture(example.fixture);
        variant = nextVariant;
      }
      const { captured: observed, text } = await runCompatibilityCase(app, example, fixture);
      if (
        !observed ||
        typeof observed !== 'object' ||
        !('response' in observed) ||
        !('status' in observed) ||
        typeof observed.status !== 'number'
      )
        throw new Error('Missing response');
      const path = example.path(fixture.ids);
      assertResponse(example.method, path, observed.status, observed.response, text);
      const written = example.status < 300 && (example.method === 'post' || example.method === 'put');
      if (written && 'reindexed' in (observed.response as object)) {
        if (itemWriteCases.includes(example)) disclosed.items.push(example.name);
        if (projectWriteCases.includes(example)) disclosed.projects.push(example.name);
      }
      if (example.method !== 'get' && example.status < 400) fixture = undefined;
    }
    // The optional disclosure is checked both ways: present on the writes that reindexed, absent on every
    // other successful item and project write, and each form meets its write schema.
    expect(disclosed).toEqual({
      items: [
        'create: append past a large position discloses its reindex',
        'edit: detach appends past a large position and discloses its reindex',
      ],
      projects: [
        'create: appending past a large position discloses its reindex',
        'edit: a parent change past a large position discloses its reindex',
      ],
    });
  }, 120000);

  it('generated files are current and the freshness check rejects stale contents', async () => {
    for (const [path, expected] of await renderContractArtifacts()) {
      assertCurrentArtifact(path, await readFile(path, 'utf8'), expected);
      expect(() => assertCurrentArtifact(path, `${expected}\n// stale`, expected)).toThrow(
        `Stale generated artifact: ${path}`,
      );
      expect(() => assertCurrentArtifact(path, `${expected}\n// stale`, expected)).toThrow(
        'npm run contracts:generate',
      );
    }
  });

  it('every characterized endpoint is registered and deleting a registration fails', async () => {
    const fixture = await createCompatibilityFixture();
    const scope = new Set(
      allCases.map(example => `${example.method} ${scopeOf(example.path(fixture.ids), fixture.ids)}`),
    );
    expect(scope.size).toBe(31);
    assertContractRegistration(document.paths, scope);
    const missing = structuredClone(document.paths);
    delete missing['/api/items/{id}'];
    expect(() => assertContractRegistration(missing, scope)).toThrow(
      'Missing contract registration: get /api/items/{id}',
    );
  });

  it('the response assertion exposes a field removed by a real response interceptor', async () => {
    const fixture = await createCompatibilityFixture();
    const faulty = express();
    faulty.use((_req, res, next) => {
      const json = res.json.bind(res);
      res.json = body => {
        delete body.title;
        return json(body);
      };
      next();
    });
    faulty.use(app);
    const response = await connect(faulty).get(`/api/items/${fixture.ids.movingItem}`).expect(200);
    expect(contractSchemas.ItemDetail.safeParse(response.body).success).toBe(false);
    expect(() =>
      assertResponse('get', `/api/items/${fixture.ids.movingItem}`, response.status, response.body, response.text),
    ).toThrow(/Response mismatch:.*ItemDetail:.*title/);
    const wrongAssociation = structuredClone(document);
    wrongAssociation.paths['/api/items/{id}'].get.responses[200].content!['application/json'].schema.$ref =
      '#/components/schemas/ProjectWrite';
    expect(() =>
      responseAssertion(wrongAssociation)({
        method: 'get',
        path: `/api/items/${fixture.ids.movingItem}`,
        status: response.status,
        body: response.body,
        text: response.text,
      }),
    ).toThrow(/Response mismatch:.*ProjectWrite/);
  });
});

describe('existing MCP item tools', () => {
  it('keeps the advertised names, requiredness, descriptions and open unknown-field policy', () => {
    const item_id = { type: 'string', description: 'The item ID' };
    expect(mcpItemInputSchema('get_item')).toEqual({ type: 'object', properties: { item_id }, required: ['item_id'] });
    expect(mcpItemInputSchema('move_item')).toEqual({
      type: 'object',
      properties: { item_id, workphase_id: { type: 'string', description: 'Target workphase ID' } },
      required: ['item_id', 'workphase_id'],
    });
  });

  it('runs the original get/move argument mapping against the integrated endpoints', async () => {
    const fixture = await createCompatibilityFixture();
    const api = async (path: string, options?: RequestInit) => {
      const response =
        options?.method === 'PATCH'
          ? await connect(app)
              .patch(`/api${path}`)
              .send(JSON.parse(String(options.body)))
          : await connect(app).get(`/api${path}`);
      expect(response.status).toBe(200);
      assertResponse(options?.method ?? 'get', `/api${path}`, response.status, response.body, response.text);
      return response.body;
    };
    expect(
      await callMcpItemTool('move_item', { item_id: fixture.ids.movingItem, workphase_id: fixture.ids.active }, api),
    ).toEqual({
      content: [{ type: 'text', text: `Moved item ${fixture.ids.movingItem} to workphase ${fixture.ids.active}` }],
    });
    const result = await callMcpItemTool('get_item', { item_id: fixture.ids.movingItem }, api);
    expect(JSON.parse(result.content[0].text).workphaseId).toBe(fixture.ids.active);
  });

  it('keeps raw argument forwarding and exceptions rather than adding runtime validation', async () => {
    const calls: unknown[] = [];
    const api = async (path: string, options?: RequestInit) => {
      calls.push([path, options]);
      return {};
    };
    await callMcpItemTool('move_item', { item_id: 'a/b', workphase_id: null }, api);
    expect(calls).toEqual([['/items/a%2Fb/move', { method: 'PATCH', body: '{"workphaseId":null}' }]]);
    await expect(callMcpItemTool('get_item', undefined, api)).rejects.toThrow(TypeError);
  });
});
