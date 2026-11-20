// MCP server: tools wrapping the REST API (calls localhost:3001), used by external
// Claude agents. This file is the transport and the API address; the tools themselves,
// their advertisements and their adapters, are `lib/mcpTools.ts`'s.

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { advertisedTools, deliverMcpCall } from './lib/mcpTools.js';

const API = 'http://localhost:3001/api';

async function api(path: string, options?: RequestInit) {
  const res = await fetch(`${API}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error ?? `API error ${res.status}`);
  }
  if (res.status === 204) return null;
  return res.json();
}

const server = new Server({ name: 'kanban', version: '1.0.0' }, { capabilities: { tools: {} } });

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: advertisedTools() }));

server.setRequestHandler(CallToolRequestSchema, async request => {
  const { name, arguments: args } = request.params;
  return deliverMcpCall(name, args, api);
});

const transport = new StdioServerTransport();
await server.connect(transport);
