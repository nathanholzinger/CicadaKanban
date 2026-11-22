// Accounts for every registered operation, status and query parameter from the characterization corpora:
// a status the document registers that no case answers is named here with its reason, and a case that
// answers a status the document doesn't register fails the response check (`apiContracts.test.ts`).
// The responses themselves are checked against their schemas there; this only shows each registration
// was reached.

import { describe, expect, it } from 'vitest';
import { contractOperations, createContractDocument } from '../../src/schemas/openapi.js';
import { allCases as cases } from './contractCorpora.js';
import { createCompatibilityFixture, scopeOf } from './compatibilityHarness.js';

// Registered answers no case reaches. A 500 is the error middleware's backstop: no input may provoke one
// (wiki api-standards §5), so a case would have to break the database to see the route fail. That holds for a
// route that only reads rows or deletes one, and for every write since the type and body rules (CF2, OQ6,
// OQ12) turned the inputs that reached one into 400s. The body the parser refuses runs before any route, so
// its 400 is each body-taking operation's own case and its 413 is shown once for all: `requestEnforcement.test.ts`
// sends every operation that takes a body one over the limit.
const backstop = (...routes: string[]) =>
  Object.fromEntries(routes.map(route => [`${route} 500`, "the error middleware's backstop; no input provokes it"]));
const sizeLimit = (...routes: string[]) =>
  Object.fromEntries(
    routes.map(route => [
      `${route} 413`,
      "the parser's size refusal, which runs before any route; requestEnforcement.test.ts sends each operation an oversize body",
    ]),
  );
const unexercised: Record<string, string> = {
  ...backstop(
    'get /api/projects',
    'get /api/projects/depth-cap',
    'get /api/projects/{id}',
    'delete /api/projects/{id}',
    'get /api/items/{id}',
    'delete /api/items/{id}',
    'get /api/workflows',
    'get /api/workflows/{id}',
    'delete /api/workflows/{id}',
    'delete /api/workphases/{id}',
    'get /api/boards',
    'get /api/boards/{id}',
    'delete /api/boards/{id}',
    'delete /api/columns/{id}',
    'get /api/agents',
    'delete /api/agents/{id}',
    'get /api/attachments/item/{itemId}',
    'delete /api/attachments/{id}',
    'get /api/item-types',
    'delete /api/item-types/{id}',
    'get /api/labels',
    'delete /api/labels/{id}',
    'get /api/labels/item/{itemId}',
    'delete /api/labels/item/{itemId}/{labelId}',
    'get /api/notifications',
    'patch /api/notifications/read-all',
    'patch /api/notifications/{id}/read',
    'get /api/workflow-templates',
    'get /api/workflow-templates/{id}',
  ),
  ...backstop(
    'post /api/items',
    'put /api/items/{id}',
    'patch /api/items/{id}/move',
    'post /api/items/{id}/comments',
    'post /api/projects',
    'put /api/projects/{id}',
    'patch /api/projects/{id}/move',
    'post /api/workflows',
    'put /api/workflows/{id}',
    'post /api/workphases',
    'put /api/workphases/{id}',
    'patch /api/workphases/reorder',
    'post /api/boards',
    'put /api/boards/{id}',
    'post /api/columns',
    'put /api/columns/{id}',
    'patch /api/columns/reorder',
    'post /api/agents',
    'put /api/agents/{id}',
    'post /api/item-types',
    'put /api/item-types/{id}',
    'post /api/attachments/item/{itemId}',
    'post /api/labels',
    'post /api/labels/item/{itemId}',
  ),
  ...sizeLimit(
    'post /api/items',
    'put /api/items/{id}',
    'patch /api/items/{id}/move',
    'post /api/items/{id}/comments',
    'post /api/projects',
    'put /api/projects/{id}',
    'patch /api/projects/{id}/move',
    'post /api/workflows',
    'put /api/workflows/{id}',
    'post /api/workphases',
    'put /api/workphases/{id}',
    'patch /api/workphases/reorder',
    'post /api/boards',
    'put /api/boards/{id}',
    'post /api/columns',
    'put /api/columns/{id}',
    'patch /api/columns/reorder',
    'post /api/agents',
    'put /api/agents/{id}',
    'post /api/item-types',
    'put /api/item-types/{id}',
    'post /api/attachments/item/{itemId}',
    'post /api/labels',
    'post /api/labels/item/{itemId}',
  ),
  // The query schema could refuse a value, but Express's query parser gives a string or an array of
  // strings for every key, and the schema accepts both, so no request reaches the 400.
  'get /api/workflows 400': 'the query schema accepts every value the parser produces; no request is refused',
};

describe('operation inventory', () => {
  it('every registered operation and status is answered by a case, or named here with its reason', async () => {
    const { ids } = await createCompatibilityFixture();
    const answered = new Set(
      cases.map(example => `${example.method} ${scopeOf(example.path(ids), ids)} ${example.status}`),
    );
    const registered = contractOperations.flatMap(operation =>
      Object.keys(operation.responses).map(status => `${operation.method} ${operation.path} ${status}`),
    );
    const missed = registered.filter(key => !answered.has(key));
    expect(Object.fromEntries(missed.map(key => [key, unexercised[key] ?? 'unexplained']))).toEqual(unexercised);
    // The reasons stay current: one that names an answer a case now reaches is stale.
    expect(Object.keys(unexercised).filter(key => answered.has(key))).toEqual([]);
  });

  it('every query parameter is sent by a case that reaches its operation', async () => {
    const { ids } = await createCompatibilityFixture();
    const sent = new Set(
      cases.flatMap(example => {
        const path = example.path(ids);
        const query = new URLSearchParams(path.split('?')[1] ?? '');
        return [...query.keys()].map(name => `${example.method} ${scopeOf(path, ids)} ${name}`);
      }),
    );
    const parameters = contractOperations.flatMap(operation =>
      operation.parameters
        .filter(parameter => parameter.in === 'query')
        .map(parameter => `${operation.method} ${operation.path} ${parameter.name}`),
    );
    expect(parameters.length).toBeGreaterThan(0);
    expect(parameters.filter(key => !sent.has(key))).toEqual([]);
  });

  // The decorated rows a workflow or a board holds are the item resource's own schemas by reference, so a
  // field added to an item reaches every place the API shows one, and none keeps a copy that could drift.
  it('decorated item rows reference the authoritative item schemas', () => {
    type Property = { $ref?: string; items?: { $ref?: string } };
    type Component = { properties?: Record<string, Property> };
    const schemas = createContractDocument().components.schemas as Record<string, Component>;
    const rowsOf = (name: string, field: string) => schemas[name].properties?.[field]?.items?.$ref;
    const ref = (name: string) => `#/components/schemas/${name}`;
    expect(rowsOf('WorkflowDetail', 'items')).toBe(ref('ItemChild'));
    expect(rowsOf('ColumnSubRow', 'items')).toBe(ref('Item'));
    expect(rowsOf('BoardUnsorted', 'invalidItems')).toBe(ref('Item'));
    // A child row is an item and its depth, field for field.
    const item = schemas.Item.properties!;
    const child = schemas.ItemChild.properties!;
    expect(Object.keys(child).sort()).toEqual([...Object.keys(item), 'depth'].sort());
    for (const name of Object.keys(item)) expect(child[name]).toEqual(item[name]);
    // No other component restates an item's decoration: the position scope is carried by the item resource's own schemas alone.
    const carriers = Object.entries(schemas)
      .filter(([, schema]) => schema.properties && 'positionScope' in schema.properties)
      .map(([name]) => name);
    expect(carriers).toEqual(['Item', 'ItemChild', 'ItemDetail', 'ItemWrite']);
  });
});
