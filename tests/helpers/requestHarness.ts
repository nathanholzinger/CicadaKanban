import { expect, type APIResponse, type Page, type Request, type Route } from '@playwright/test';

// Observation and response controls for the page's requests. Its writes and its board
// loads are recorded. A write can be refused or held before it reaches the server,
// or saved with its answer delayed or held. A read can be refused, or its answer held.
// A write's body is captured at send time, whatever is done with it after.
export interface RecordedWrite {
  method: string;
  url: string;
  body: unknown;
}

function record(request: Request): RecordedWrite {
  let body: unknown;
  try {
    body = request.postDataJSON();
  } catch {
    body = request.postData();
  }
  return { method: request.method(), url: request.url(), body };
}

// Watches until this page closes; APIRequestContext setup is outside the observation.
export function watchWrites(page: Page): RecordedWrite[] {
  const writes: RecordedWrite[] = [];
  page.on('request', request => {
    if (request.method() !== 'GET') writes.push(record(request));
  });
  return writes;
}

// APIRequestContext reads are outside this observation, so a fresh saved-state
// assertion does not masquerade as a reload made by the open board.
export function watchBoardLoads(page: Page): string[] {
  const loads: string[] = [];
  page.on('request', request => {
    if (request.method() === 'GET' && /^\/api\/boards\/[^/]+$/.test(new URL(request.url()).pathname)) {
      loads.push(request.url());
    }
  });
  return loads;
}

// The path of item `id`'s move, `PATCH /api/items/:id/move`, which the move helpers build their matches from.
export const movePath = (id: string) => `/api/items/${id}/move`;

// The moves the page sent for item `id`, in the order sent. Reads the requests `watchWrites` recorded.
export const movesOf = (writes: readonly RecordedWrite[], id: string) =>
  writes.filter(write => write.method === 'PATCH' && write.url.endsWith(movePath(id)));

// Exactly one move request, for item `id`, with `body`. Reads the requests `watchWrites` recorded.
export function expectOneMove(writes: readonly RecordedWrite[], id: string, body: Record<string, unknown>) {
  expect(writes).toEqual([{ method: 'PATCH', url: expect.stringMatching(new RegExp(`${movePath(id)}$`)), body }]);
}

export function successfulWrite(page: Page, method: string, pathname: string) {
  return page
    .waitForResponse(
      response => response.request().method() === method && new URL(response.url()).pathname === pathname,
    )
    .then(response => {
      expect(response.ok(), `${method} ${pathname} succeeds (${response.status()})`).toBe(true);
      return response;
    });
}

const WRITE_GRACE_MS = 300;

// A no-write assertion needs a quiet interval after the gesture settles: no page
// state promises that a deferred request handler has already had its turn.
export async function settledWrites(page: Page, writes: readonly RecordedWrite[]): Promise<readonly RecordedWrite[]> {
  await page.waitForTimeout(WRITE_GRACE_MS);
  return writes;
}

// The same quiet interval, for a no-reload assertion on the board loads `watchBoardLoads` recorded.
export async function settledLoads(page: Page, loads: readonly string[]): Promise<readonly string[]> {
  await page.waitForTimeout(WRITE_GRACE_MS);
  return loads;
}

// The server saves each move immediately; only its answer to the page is delayed.
export async function delayMoveResponses(page: Page, ms: (n: number) => number) {
  let n = 0;
  await page.route('**/api/items/*/move', async (route: Route) => {
    const wait = ms(n++);
    const response = await route.fetch();
    await new Promise(resolve => setTimeout(resolve, wait));
    await route.fulfill({ response });
  });
}

// Refused moves never reach the server. An optional delay lets a later drag
// start before the refusal causes the board to reload.
export async function refuseMoves(page: Page, { afterMs = 0 }: { afterMs?: number } = {}) {
  await page.route('**/api/items/*/move', async (route: Route) => {
    if (afterMs > 0) await new Promise(resolve => setTimeout(resolve, afterMs));
    await route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify({ error: 'refused' }) });
  });
}

export interface HeldWrite {
  request: RecordedWrite;
  status: number;
  body: unknown;
}

// Holds one matching answer; subsequent requests pass through. Successful writes
// reach the server before arrived() resolves, and their real response is retained.
export async function holdNextWrite(
  page: Page,
  { method, url, outcome }: { method: string; url: string; outcome: 'succeed' | 'refuse' },
) {
  let captured = false;
  let held: HeldWrite | undefined;
  let release!: () => void;
  const gate = new Promise<void>(resolve => (release = resolve));
  const handler = async (route: Route) => {
    if (captured || route.request().method() !== method) return route.fallback();
    captured = true;
    const request = record(route.request());
    const response: APIResponse | null = outcome === 'succeed' ? await route.fetch() : null;
    let body: unknown = { error: 'refused' };
    if (response) {
      const text = await response.text();
      try {
        body = text ? JSON.parse(text) : null;
      } catch {
        body = text;
      }
    }
    held = { request, status: response?.status() ?? 400, body };
    await gate;
    if (response) await route.fulfill({ response });
    else await route.fulfill({ status: 400, contentType: 'application/json', body: JSON.stringify(held.body) });
  };
  await page.route(url, handler);
  return {
    async arrived(): Promise<HeldWrite> {
      await expect.poll(() => held, { message: `one ${method} ${url} answer is held` }).toBeDefined();
      return held!;
    },
    release,
    async dispose() {
      release();
      await page.unroute(url, handler);
    },
  };
}

// What holdNextWrite returns: the held answer, and the controls that let it through.
export type WriteHold = Awaited<ReturnType<typeof holdNextWrite>>;

// Holds the first GET that matches `url`, a board, an item or the project list. By default
// (`succeed`) the request reaches the server and its real answer is held after the server has
// produced its snapshot. With `refuse` the request never reaches the server: no snapshot is taken,
// and release answers with a synthesized 400.
// Later matching reads pass through, so the page can retry while this answer is held.
export async function holdNextRead(page: Page, url: string, outcome: 'succeed' | 'refuse' = 'succeed') {
  let captured = false;
  let arrived = false;
  let release!: () => void;
  const gate = new Promise<void>(resolve => (release = resolve));
  const handler = async (route: Route) => {
    if (captured || route.request().method() !== 'GET') return route.fallback();
    captured = true;
    const response = outcome === 'succeed' ? await route.fetch() : null;
    arrived = true;
    await gate;
    if (response) await route.fulfill({ response });
    else await route.fulfill({ status: 400, contentType: 'application/json', body: '{"error":"refused"}' });
  };
  await page.route(url, handler);
  return {
    arrived: () => expect.poll(() => arrived, { message: `one GET ${url} answer is held` }).toBe(true),
    release,
    async dispose() {
      release();
      await page.unroute(url, handler);
    },
  };
}

// Holds one write before it reaches the server, then lets its real answer through.
// Used when a read must capture the saved state before that write is saved.
export async function holdNextDeferredWrite(page: Page, method: string, url: string) {
  let captured = false;
  let arrived = false;
  let release!: () => void;
  const gate = new Promise<void>(resolve => (release = resolve));
  const handler = async (route: Route) => {
    if (captured || route.request().method() !== method) return route.fallback();
    captured = true;
    arrived = true;
    await gate;
    const response = await route.fetch();
    await route.fulfill({ response });
  };
  await page.route(url, handler);
  return {
    arrived: () => expect.poll(() => arrived, { message: `one ${method} ${url} request is held` }).toBe(true),
    release,
    async dispose() {
      release();
      await page.unroute(url, handler);
    },
  };
}
