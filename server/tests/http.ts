// How the tests send requests: through one listening server per app and one keep-alive agent, so
// connections are reused. Supertest given a bare app opens a temporary server and a new connection for
// every request, and Windows holds each closed connection's port for about two minutes, so a suite that
// sends tens of thousands of requests (a fixture is dozens each) used up the dynamic port range and
// failed with `connect EADDRINUSE`. `connect(app)` answers what `request(app)` does for the verbs the tests
// use, and nothing a test asserts differs. `tests/setup.ts` closes the servers and sockets after each file.

import http from 'node:http';
import type { Express } from 'express';
import request, { type Test } from 'supertest';

const agent = new http.Agent({ keepAlive: true });
const servers = new Map<Express, http.Server>();
const verbs = ['get', 'post', 'put', 'patch', 'delete'] as const;

function listening(app: Express): http.Server {
  let server = servers.get(app);
  if (!server) {
    server = http.createServer(app);
    // One client, with requests a test awaits in turn: an idle socket the server closed on its own
    // timeout would be a request lost to a race, so the server never closes one itself.
    server.keepAliveTimeout = 0;
    // No host: the address is known as soon as this returns, which supertest relies on. With a host it
    // isn't yet, and supertest then listens again itself and closes the server after the request.
    server.listen(0);
    servers.set(app, server);
  }
  return server;
}

type Api = Record<(typeof verbs)[number], (path: string) => Test>;

export function connect(app: Express): Api {
  const server = listening(app);
  return Object.fromEntries(
    verbs.map(verb => [verb, (path: string) => request(server)[verb](path).agent(agent)]),
  ) as Api;
}

/** Closes the connections and the servers `connect` opened, so a test file ends with nothing listening. */
export async function closeHttp(): Promise<void> {
  agent.destroy();
  const open = [...servers.values()];
  servers.clear();
  await Promise.all(open.map(server => new Promise<void>(resolve => server.close(() => resolve()))));
}
