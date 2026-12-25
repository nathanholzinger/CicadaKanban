// The MCP server end to end over its real stdio transport: the real `mcp.ts` as a child process, an SDK client
// on its pipes, and a backend that is this process's own application on a port of its own, over the
// Vitest database. The child opens no database, and `mcpStdioPreload.mjs` lets it reach only the
// production API address, answered by that backend, so the development server and its database are never
// touched. These are protocol and delivery checks, with the REST answers they carry as evidence:
// that listing, each tool's call and result delivery, and the error delivery all work through the SDK's
// dispatch, which the adapter tests (`mcpTools.test.ts`) can't show. Business outcomes stay with the
// route suites. The advertised list and each call's result are snapshots, taken before the adapters moved
// out of `mcp.ts` (M4 Batch 3), so the move is held to the output it had.

import http from 'node:http';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport, getDefaultEnvironment } from '@modelcontextprotocol/sdk/client/stdio.js';
import { app } from '../../src/index.js';
import type { FixtureIds, FixtureVariant } from './compatibilityCases.js';
import { createCompatibilityFixture } from './compatibilityHarness.js';

const serverRoot = fileURLToPath(new URL('../../', import.meta.url));
// `--import` takes a module URL, which a Windows path isn't.
const preload = pathToFileURL(fileURLToPath(new URL('./mcpStdioPreload.mjs', import.meta.url))).href;
const nodeArguments = (port: number) => ({
  command: process.execPath,
  args: ['--import', 'tsx', '--import', preload, path.join('src', 'mcp.ts')],
  cwd: serverRoot,
  env: { ...getDefaultEnvironment(), KANBAN_TEST_API_PORT: String(port) },
});

let backend: http.Server;
let client: Client;

beforeAll(async () => {
  backend = http.createServer(app);
  await new Promise<void>(resolve => backend.listen(0, '127.0.0.1', resolve));
  const { port } = backend.address() as { port: number };
  client = new Client({ name: 'stdio-test', version: '0.0.0' });
  await client.connect(new StdioClientTransport({ ...nodeArguments(port), stderr: 'pipe' }));
}, 60000);

afterAll(async () => {
  await client?.close();
  await new Promise(resolve => backend?.close(resolve));
});

// The generated ids are new on every run: the fixture's are named, the rest numbered in order of appearance.
function normalizer(labels: Map<string, string>) {
  const generated = new Map<string, string>();
  const uuid = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
  return (value: unknown): unknown => {
    let text = JSON.stringify(value) ?? 'null';
    for (const [id, label] of labels) text = text.replaceAll(id, label);
    text = text.replace(uuid, id => {
      if (!generated.has(id)) generated.set(id, `<uuid:${generated.size + 1}>`);
      return generated.get(id)!;
    });
    return JSON.parse(text);
  };
}

type Args = Record<string, unknown> | undefined;
type Call = { tool: string; args?: (ids: FixtureIds) => Args };
type Scenario = Call & { name: string; fixture?: FixtureVariant; follow?: Call[] };

const getItem = (item: keyof FixtureIds): Call => ({ tool: 'get_item', args: f => ({ item_id: f[item] }) });

const scenarios: Scenario[] = [
  // ── Reads ──
  { name: 'list_projects: every project', tool: 'list_projects' },
  { name: 'list_workflows: every workflow', tool: 'list_workflows', args: () => ({}) },
  { name: 'list_workflows: a project filter', tool: 'list_workflows', args: f => ({ project_id: f.project }) },
  {
    name: 'list_workflows: an empty project filter is no filter',
    tool: 'list_workflows',
    args: () => ({ project_id: '' }),
  },
  {
    name: 'list_workflows: a project filter is escaped into the query',
    tool: 'list_workflows',
    args: () => ({ project_id: 'a&b=c#d' }),
  },
  {
    name: 'get_workflow: a workflow with its workphases, and no items',
    tool: 'get_workflow',
    args: f => ({ workflow_id: f.workflow }),
  },
  {
    name: 'list_workflow_items: every item of the projects that use the workflow',
    tool: 'list_workflow_items',
    args: f => ({ workflow_id: f.workflow }),
  },
  {
    name: 'list_workflow_items: an id that names no workflow is an error result',
    tool: 'list_workflow_items',
    args: () => ({ workflow_id: 'missing' }),
  },
  {
    name: 'get_workflow: an id that names no workflow is an error result',
    tool: 'get_workflow',
    args: () => ({ workflow_id: 'missing' }),
  },
  {
    name: 'get_workflow: OQ7: a dot is refused before any request',
    tool: 'get_workflow',
    args: () => ({ workflow_id: '.' }),
  },
  {
    name: 'get_item: OQ7: a double dot is refused before any request',
    tool: 'get_item',
    args: () => ({ item_id: '..' }),
  },
  { name: 'get_item: an item with its children and activity', ...getItem('movingItem') },
  {
    name: 'get_item: an id that names no item is an error result',
    tool: 'get_item',
    args: () => ({ item_id: 'missing' }),
  },
  { name: 'get_item: an id with a slash is escaped, not a path', tool: 'get_item', args: () => ({ item_id: 'a/b' }) },
  { name: 'get_item: a number is forwarded as text', tool: 'get_item', args: () => ({ item_id: 7 }) },
  { name: 'get_item: no arguments at all is an error result', tool: 'get_item' },

  // ── create_item ──
  {
    name: 'create_item: a title and a project',
    tool: 'create_item',
    args: f => ({ title: 'New', project_id: f.project }),
  },
  {
    name: 'create_item: a workphase and a description',
    tool: 'create_item',
    args: f => ({ title: 'New', project_id: f.project, workphase_id: f.todo, description: 'Notes' }),
  },
  {
    name: 'create_item: a type named in another case is looked up',
    tool: 'create_item',
    args: f => ({ title: 'New', project_id: f.project, type: 'FIXTURE type' }),
  },
  {
    name: 'create_item: a type named by its id is looked up',
    tool: 'create_item',
    args: f => ({ title: 'New', project_id: f.project, type: f.itemType }),
  },
  {
    name: 'create_item: a type that names none lists the available ones',
    tool: 'create_item',
    args: f => ({ title: 'New', project_id: f.project, type: 'Nope' }),
  },
  {
    name: 'create_item: a detached child of a parent',
    tool: 'create_item',
    args: f => ({ title: 'New', parent_id: f.parentItem, is_attached: false }),
  },
  {
    name: 'create_item: no project and no parent makes an item with no project',
    tool: 'create_item',
    args: () => ({ title: 'New' }),
  },
  {
    name: 'create_item: a status of active starts at the first workphase',
    tool: 'create_item',
    args: f => ({ title: 'New', project_id: f.project, status: 'active' }),
  },
  {
    name: 'create_item: a workphase with a status of backlog is an error result',
    tool: 'create_item',
    args: f => ({ title: 'New', project_id: f.project, workphase_id: f.todo, status: 'backlog' }),
  },
  { name: 'create_item: no title is an error result', tool: 'create_item', args: f => ({ project_id: f.project }) },

  // ── update_item ──
  { name: 'update_item: a title', tool: 'update_item', args: f => ({ item_id: f.movingItem, title: 'Renamed' }) },
  {
    name: 'update_item: a description',
    tool: 'update_item',
    args: f => ({ item_id: f.movingItem, description: 'Notes' }),
  },
  {
    name: 'update_item: a null parent makes the item top-level',
    tool: 'update_item',
    args: f => ({ item_id: f.attachedChild, parent_id: null }),
  },
  {
    name: 'update_item: detaching a child',
    tool: 'update_item',
    args: f => ({ item_id: f.attachedChild, is_attached: false }),
  },
  { name: 'update_item: no fields only touches the item', tool: 'update_item', args: f => ({ item_id: f.movingItem }) },
  {
    name: 'update_item: an id that names no item is an error result',
    tool: 'update_item',
    args: () => ({ item_id: 'missing', title: 'Renamed' }),
  },

  // ── move_item ──
  {
    name: 'move_item: a workphase',
    tool: 'move_item',
    args: f => ({ item_id: f.movingItem, workphase_id: f.active }),
    follow: [getItem('movingItem')],
  },
  {
    name: 'move_item: a status alone',
    tool: 'move_item',
    args: f => ({ item_id: f.movingItem, status: 'done' }),
    follow: [getItem('movingItem')],
  },
  {
    name: 'move_item: a status and a placement beside another item',
    tool: 'move_item',
    args: f => ({ item_id: f.movingItem, status: 'backlog', anchor_id: f.prevItem, side: 'after' }),
    follow: [getItem('movingItem')],
  },
  {
    name: 'move_item: a workphase with a status of done is an error result',
    tool: 'move_item',
    args: f => ({ item_id: f.movingItem, workphase_id: f.active, status: 'done' }),
  },
  {
    name: 'move_item: a workphase that names none is an error result',
    tool: 'move_item',
    args: f => ({ item_id: f.movingItem, workphase_id: 'missing' }),
  },
  {
    name: 'move_item: a null workphase is forwarded and files the item in Unsorted',
    tool: 'move_item',
    args: f => ({ item_id: f.movingItem, workphase_id: null }),
    follow: [getItem('movingItem')],
  },
  {
    name: 'move_item: an item that names none is an error result',
    tool: 'move_item',
    args: f => ({ item_id: 'missing', workphase_id: f.active }),
  },

  // ── add_item_comment ──
  {
    name: 'add_item_comment: a comment, then the activity it joins',
    tool: 'add_item_comment',
    args: f => ({ item_id: f.movingItem, content: 'A note' }),
    follow: [getItem('movingItem')],
  },
  {
    name: 'add_item_comment: no content is an error result',
    tool: 'add_item_comment',
    args: f => ({ item_id: f.movingItem }),
  },
  {
    name: 'add_item_comment: an item that names none is an error result',
    tool: 'add_item_comment',
    args: () => ({ item_id: 'missing', content: 'A note' }),
  },

  // ── Dispatch ──
  { name: 'a tool that is not advertised is an error result', tool: 'delete_everything', args: () => ({}) },
];

describe('the MCP server over stdio', () => {
  it('lists the nine tools with their exact names, descriptions and input schemas', async () => {
    const { tools } = await client.listTools();
    expect(tools.map(tool => tool.name)).toEqual([
      'list_projects',
      'list_workflows',
      'get_workflow',
      'list_workflow_items',
      'get_item',
      'create_item',
      'update_item',
      'move_item',
      'add_item_comment',
    ]);
    expect(tools).toMatchSnapshot();
  });

  it('names every scenario once, since a name is its snapshot key', () => {
    const names = scenarios.map(scenario => scenario.name);
    expect(new Set(names).size).toBe(names.length);
  });

  for (const scenario of scenarios) {
    // check-docs-ignore-next-line test-title -- the title is the scenario's name, which keys its snapshot
    it(scenario.name, async () => {
      const fixture = await createCompatibilityFixture(scenario.fixture);
      const normalize = normalizer(fixture.labels);
      const run = async ({ tool, args }: Call) => {
        const result = await client.callTool({ name: tool, arguments: args?.(fixture.ids) });
        return { tool, args: normalize(args?.(fixture.ids)), result: normalize(result) };
      };
      const first = await run(scenario);
      const followed = [];
      for (const call of scenario.follow ?? []) followed.push(await run(call));
      expect({ ...first, followed }).toMatchSnapshot();
    });
  }
});

// The preload is what keeps the child off every server but the test backend, so its refusals are shown, not
// assumed: a request for any other address, the development server's included, fails before it is sent.
describe('the stdio test seam', () => {
  it('refuses a request for any address but the production API address', () => {
    const attempt = (url: string) =>
      spawnSync(
        process.execPath,
        ['--import', preload, '-e', `fetch(${JSON.stringify(url)}).then(() => process.exit(0), () => process.exit(3))`],
        { env: { ...getDefaultEnvironment(), KANBAN_TEST_API_PORT: '1' }, encoding: 'utf8', timeout: 20000 },
      );
    // The refusal is a throw before any request, so none of these reach a port.
    for (const url of [
      'http://localhost:3001/api-other',
      'http://localhost:3002/api/health',
      'http://example.test/api/health',
    ]) {
      const outcome = attempt(url);
      expect(outcome.status, url).not.toBe(0);
      expect(outcome.stderr, url).toContain('MCP test seam: refused a request outside http://localhost:3001/api');
    }
    // The production address itself is sent to the test port (nothing listens on port 1, so it fails there).
    const production = attempt('http://localhost:3001/api/health');
    expect(production.status).toBe(3);
    expect(production.stderr).not.toContain('MCP test seam');
  }, 60000);
});
