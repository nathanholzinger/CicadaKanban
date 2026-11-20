// Loaded into the MCP server's process by `mcpStdio.test.ts` (`node --import ... src/mcp.ts`), never in
// production, so the server under test is the real `mcp.ts` with its address unchanged. It answers the
// server's `fetch` by sending a request for the production API address to the test backend's port, and
// refuses every other address, so a request can never reach the development server on a port of its own
// or any other host. If `mcp.ts`'s default address changes, its requests are refused here and the stdio
// tests fail, naming the address.

const production = 'http://localhost:3001/api';
const port = process.env.KANBAN_TEST_API_PORT ?? '';
if (!/^\d+$/.test(port)) throw new Error('KANBAN_TEST_API_PORT must name the test backend');

const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  // `mcp.ts` passes a string. A `Request` carries its own method and body, which this would drop, so it is refused.
  if (typeof input !== 'string') throw new Error('MCP test seam: refused a request that is not a URL string');
  const url = input;
  if (url !== production && !url.startsWith(`${production}/`) && !url.startsWith(`${production}?`)) {
    throw new Error(`MCP test seam: refused a request outside ${production}: ${url}`);
  }
  return realFetch(`http://127.0.0.1:${port}/api${url.slice(production.length)}`, init);
};
