// Partial HTTP contract assembled from ordinary endpoint metadata and Zod's native registry.
// Each resource's schemas and operations are in `contract/`; this file assembles them and builds
// the document. Request parsing is independent of this document; response enforcement is test-only.

import * as z from 'zod';
import {
  errorSchema,
  idParamsSchema,
  idSchema,
  missingIdsErrorSchema,
  positionScopeSchema,
  reindexedPositionSchema,
  reorderEntrySchema,
  reorderedSchema,
  sideSchema,
  successSchema,
} from './common.js';
import { agentContract } from './contract/agents.js';
import { attachmentContract } from './contract/attachments.js';
import { boardContract } from './contract/boards.js';
import { columnContract } from './contract/columns.js';
import { healthContract } from './contract/health.js';
import { itemContract } from './contract/items.js';
import { itemTypeContract } from './contract/itemTypes.js';
import { labelContract } from './contract/labels.js';
import { notificationContract } from './contract/notifications.js';
import { projectContract } from './contract/projects.js';
import type { ContractModule, Operation } from './contract/types.js';
import { workflowContract } from './contract/workflows.js';
import { workflowTemplateContract } from './contract/workflowTemplates.js';
import { workphaseContract } from './contract/workphases.js';

export type { HttpMethod, Operation } from './contract/types.js';

const resources: ContractModule[] = [
  itemContract,
  projectContract,
  workflowContract,
  workphaseContract,
  columnContract,
  boardContract,
  agentContract,
  attachmentContract,
  itemTypeContract,
  labelContract,
  notificationContract,
  workflowTemplateContract,
  healthContract,
];

// The wire primitives every resource shares come first, then each resource's own.
export const contractSchemas = {
  Id: idSchema,
  IdParams: idParamsSchema,
  Side: sideSchema,
  PositionScope: positionScopeSchema,
  ReindexedPosition: reindexedPositionSchema,
  Error: errorSchema,
  ReorderEntry: reorderEntrySchema,
  Reordered: reorderedSchema,
  Success: successSchema,
  MissingIdsError: missingIdsErrorSchema,
  ...itemContract.schemas,
  ...projectContract.schemas,
  ...workflowContract.schemas,
  ...workphaseContract.schemas,
  ...columnContract.schemas,
  ...boardContract.schemas,
  ...agentContract.schemas,
  ...attachmentContract.schemas,
  ...itemTypeContract.schemas,
  ...labelContract.schemas,
  ...notificationContract.schemas,
  ...workflowTemplateContract.schemas,
  ...healthContract.schemas,
};
export const contractOperations: Operation[] = resources.flatMap(resource => resource.operations);
// Schemas that are only ever read as a request's input, though no operation names them: a request
// schema or a path parameter object another schema is built from.
const inputOnlySchemas = ['IdParams', 'ReorderEntry', ...resources.flatMap(resource => resource.inputOnly)];

export function createContractDocument(
  operations: readonly Operation[] = contractOperations,
  catalog: Record<string, z.ZodType> = contractSchemas,
) {
  const registry = z.registry<{ id: string }>();
  for (const [name, schema] of Object.entries(catalog)) registry.add(schema, { id: name });
  const options = { uri: (id: string) => `#/components/schemas/${id}` };
  const input = z.toJSONSchema(registry, { ...options, io: 'input' });
  const output = z.toJSONSchema(registry, { ...options, io: 'output' });
  const inputs = new Set<string>(inputOnlySchemas);
  const keys = new Set<string>();
  const ids = new Set<string>();
  for (const operation of operations) {
    const key = `${operation.method} ${operation.path}`;
    if (keys.has(key) || ids.has(operation.operationId)) throw new Error(`Duplicate operation: ${key}`);
    keys.add(key);
    ids.add(operation.operationId);
    const pathNames = [...operation.path.matchAll(/\{([^}]+)\}/g)].map(match => match[1]).sort();
    const pathParameters = operation.parameters.filter(parameter => parameter.in === 'path');
    if (
      JSON.stringify(pathNames) !== JSON.stringify(pathParameters.map(parameter => parameter.name).sort()) ||
      pathParameters.some(parameter => !parameter.required)
    )
      throw new Error(`Path parameter disagreement: ${key}`);
    const parameters = operation.parameters.map(parameter => `${parameter.in}:${parameter.name}`);
    if (new Set(parameters).size !== parameters.length) throw new Error(`Duplicate parameter: ${key}`);
    const queryParameters = operation.parameters.filter(parameter => parameter.in === 'query');
    if (queryParameters.length && !operation.query) throw new Error(`Missing query schema: ${key}`);
    if (operation.query) {
      const query = input.schemas[operation.query];
      if (!query || query.type !== 'object') throw new Error(`Invalid query schema: ${key}`);
      if (
        JSON.stringify(Object.keys(query.properties ?? {}).sort()) !==
        JSON.stringify(queryParameters.map(p => p.name).sort())
      ) {
        throw new Error(`Query parameter disagreement: ${key}`);
      }
      for (const parameter of queryParameters) {
        const property = query.properties?.[parameter.name];
        if (
          typeof property !== 'object' ||
          property.$ref !== `#/components/schemas/${parameter.schema}` ||
          (query.required ?? []).includes(parameter.name) !== parameter.required
        )
          throw new Error(`Query parameter schema/requiredness disagreement: ${key} ${parameter.name}`);
      }
      inputs.add(operation.query);
    }
    if (operation.body) inputs.add(operation.body);
    operation.parameters.forEach(parameter => inputs.add(parameter.schema));
    if (!Object.keys(operation.responses).length) throw new Error(`Missing responses: ${key}`);
    for (const [status, response] of Object.entries(operation.responses)) {
      if (!/^[1-5]\d\d$/.test(status)) throw new Error(`Invalid response status: ${key} ${status}`);
      if ((status === '204' || status === '304') && response.schema)
        throw new Error(`Bodyless status has a schema: ${key} ${status}`);
    }
    for (const name of [
      operation.body,
      operation.query,
      ...operation.parameters.map(p => p.schema),
      ...Object.values(operation.responses).map(r => r.schema),
    ]) {
      if (name && !Object.hasOwn(catalog, name)) throw new Error(`Unknown schema: ${key} ${name}`);
    }
  }
  const schemas = Object.fromEntries(
    Object.keys(catalog).map(name => {
      const { $schema, $id, ...schema } = (inputs.has(name) ? input : output).schemas[name];
      void $schema;
      void $id;
      return [name, schema];
    }),
  );
  const ref = (name: string) => ({ $ref: `#/components/schemas/${name}` });
  type Response = { description: string; content?: { 'application/json': { schema: { $ref: string } } } };
  type DocumentOperation = { operationId: string; responses: Record<string, Response> };
  const paths: Record<string, Record<string, DocumentOperation>> = {};
  for (const operation of operations) {
    paths[operation.path] ??= {};
    paths[operation.path][operation.method] = {
      operationId: operation.operationId,
      ...(operation.parameters.length
        ? {
            parameters: operation.parameters.map(({ schema, ...parameter }) => ({ ...parameter, schema: ref(schema) })),
          }
        : {}),
      ...(operation.body
        ? { requestBody: { required: true, content: { 'application/json': { schema: ref(operation.body) } } } }
        : {}),
      responses: Object.fromEntries(
        Object.entries(operation.responses).map(([status, { schema, description }]) => [
          status,
          {
            description,
            ...(schema ? { content: { 'application/json': { schema: ref(schema) } } } : {}),
          },
        ]),
      ),
    };
  }
  return {
    openapi: '3.1.0',
    info: {
      title: 'Kanban API contract',
      version: '0.0.0',
      description:
        "The Kanban server's HTTP contract: every non-test operation, with its parameters, request body and a schema for each response status. Generated from the server's Zod schemas. What a request or answer means, and when a write is refused, is in the wiki; schema comments cite its sections.",
    },
    paths,
    components: { schemas },
  };
}
