// Each authored Bruno request for an operation the contract registers: its body meets the request
// schema, it runs against the real route as written, and its answer meets the response schema. A
// request that no longer fits the contract fails here, with the file named.

import { readFile, readdir } from 'node:fs/promises';
import { describe, it, expect } from 'vitest';
import { app } from '../../src/index.js';
import type { FixtureIds, FixtureVariant } from './compatibilityCases.js';
import { createCompatibilityFixture } from './compatibilityHarness.js';
import { scopeOf } from './scopeOf.js';
import { assertResponse, document } from './contractResponses.js';
import { documentValidator } from '../../../tools/api-contracts/document.js';
import { connect } from '../http.js';

const brunoRequests: {
  file: string;
  variables?: (ids: FixtureIds) => Record<string, string>;
  request?: string;
  /** The fixture variant the request needs, where the ordinary one lacks what it names. */
  fixture?: FixtureVariant;
  status: number;
}[] = [
  {
    file: 'items/create-item.bru',
    variables: f => ({ projectId: f.project, workphaseId: f.todo }),
    request: 'ItemCreate',
    status: 201,
  },
  { file: 'items/get-item.bru', variables: f => ({ itemId: f.movingItem }), status: 200 },
  {
    file: 'items/update-item.bru',
    variables: f => ({ itemId: f.movingItem, parentItemId: f.parentItem }),
    request: 'ItemUpdate',
    status: 200,
  },
  {
    file: 'items/move-item.bru',
    variables: f => ({ itemId: f.movingItem, workphaseId: f.active, anchorId: f.nextItem }),
    request: 'ItemMove',
    status: 200,
  },
  { file: 'projects/list-projects.bru', status: 200 },
  { file: 'projects/create-project.bru', request: 'ProjectCreate', status: 201 },
  { file: 'projects/get-project.bru', variables: f => ({ projectId: f.project }), status: 200 },
  {
    file: 'projects/update-project.bru',
    variables: f => ({ projectId: f.project }),
    request: 'ProjectUpdate',
    status: 200,
  },
  {
    file: 'projects/move-project.bru',
    variables: f => ({
      projectId: f.movingProject,
      prevProjectId: f.prevProject,
      nextProjectId: f.nextProject,
    }),
    request: 'ProjectMove',
    status: 200,
  },
  { file: 'projects/delete-project.bru', variables: f => ({ projectId: f.movingProject }), status: 204 },
  { file: 'workflows/list-workflows.bru', variables: f => ({ projectId: f.project }), status: 200 },
  { file: 'workflows/get-workflow.bru', variables: f => ({ workflowId: f.workflow }), status: 200 },
  { file: 'workflows/list-workflow-items.bru', variables: f => ({ workflowId: f.workflow }), status: 200 },
  {
    file: 'workflows/create-workflow.bru',
    variables: f => ({ projectId: f.movingProject, templateId: f.quickTemplate }),
    request: 'WorkflowCreate',
    status: 201,
  },
  {
    file: 'workphases/create-workphase.bru',
    variables: f => ({ workflowId: f.workflow }),
    request: 'WorkphaseCreate',
    status: 201,
  },
  { file: 'workphases/delete-workphase.bru', variables: f => ({ workphaseId: f.todo }), status: 204 },
  {
    file: 'boards/list-boards.bru',
    variables: f => ({ workflowId: f.workflow }),
    fixture: 'board-columns',
    status: 200,
  },
  { file: 'boards/get-board.bru', variables: f => ({ boardId: f.board }), fixture: 'board-columns', status: 200 },
  {
    file: 'boards/create-board.bru',
    variables: f => ({ workflowId: f.workflow }),
    request: 'BoardCreate',
    status: 201,
  },
  {
    file: 'boards/update-board.bru',
    variables: f => ({ boardId: f.board }),
    request: 'BoardUpdate',
    fixture: 'board-columns',
    status: 200,
  },
  {
    file: 'boards/delete-board.bru',
    variables: f => ({ boardId: f.secondBoard }),
    fixture: 'board-columns',
    status: 204,
  },
  {
    file: 'columns/create-column.bru',
    variables: f => ({ boardId: f.emptyBoard, workphaseId: f.todo }),
    request: 'ColumnCreate',
    fixture: 'board-columns',
    status: 201,
  },
  {
    file: 'columns/update-column.bru',
    variables: f => ({ columnId: f.workColumn }),
    request: 'ColumnUpdate',
    fixture: 'board-columns',
    status: 200,
  },
  {
    file: 'columns/reorder-columns.bru',
    variables: f => ({ columnId: f.secondTodoColumn }),
    request: 'ColumnReorder',
    fixture: 'board-columns',
    status: 200,
  },
  { file: 'workflow-templates/list-templates.bru', status: 200 },
  { file: 'workflow-templates/get-template.bru', variables: f => ({ templateId: f.quickTemplate }), status: 200 },
  {
    file: 'columns/delete-column.bru',
    variables: f => ({ columnId: f.secondActiveColumn }),
    fixture: 'board-columns',
    status: 204,
  },
];

type Scenario = (typeof brunoRequests)[number];
type Http = 'get' | 'post' | 'put' | 'patch' | 'delete';

/** A Bruno request with its variables filled in, as the collection would send it. */
function resolve(source: string, variables: Record<string, string>) {
  const resolved = source.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => {
    if (!(name in variables)) throw new Error(`Unresolved Bruno variable: ${name}`);
    return variables[name];
  });
  const [, method, path] = resolved.match(/^(get|post|put|patch|delete) \{\s*url: (.+)/m)!;
  const bodyText = resolved.match(/body:json \{\s*([\s\S]*?)\n\}/)?.[1];
  return { method: method as Http, path: path.trim(), body: bodyText ? JSON.parse(bodyText) : undefined };
}

type DocumentOperation = {
  requestBody?: { content: { 'application/json': { schema: { $ref: string } } } };
  responses: Record<string, unknown>;
};

/**
 * What disagrees between an authored request and the operation its method and path name: no such
 * operation, a status the operation doesn't register, a body the request has and the operation lacks (or
 * the reverse), and a request schema the table names that isn't the operation's.
 */
function association(
  scenario: Pick<Scenario, 'status' | 'request'>,
  request: ReturnType<typeof resolve>,
  ids: FixtureIds,
) {
  const scope = scopeOf(request.path, ids);
  const operation = (document.paths as Record<string, Record<string, DocumentOperation>>)[scope]?.[request.method];
  if (!operation)
    return { operation: undefined, problems: [`${request.method} ${scope} names no registered operation`] };
  const problems: string[] = [];
  if (!(String(scenario.status) in operation.responses))
    problems.push(`${request.method} ${scope} registers no ${scenario.status}`);
  const registered = operation.requestBody?.content['application/json'].schema.$ref.split('/').pop();
  if (request.body !== undefined && !registered)
    problems.push(`${request.method} ${scope} takes no body, and the request has one`);
  if (request.body === undefined && registered)
    problems.push(`${request.method} ${scope} takes a ${registered}, and the request has none`);
  if (registered && scenario.request !== registered)
    problems.push(
      `${request.method} ${scope} takes a ${registered}, and the table checks ${scenario.request ?? 'none'}`,
    );
  return { operation, problems };
}

/** The variables a row passes that its file never uses, which a request that changed would leave behind. */
const unusedVariables = (source: string, variables: Record<string, string>) =>
  Object.keys(variables).filter(name => name !== 'baseUrl' && !source.includes(`{{${name}}}`));

const bruno = (file: string) => new URL(`../../../bruno/${file}`, import.meta.url);

describe('authored Bruno requests', () => {
  for (const scenario of brunoRequests) {
    it(`the authored Bruno request ${scenario.file} validates and runs without edits`, async () => {
      const fixture = await createCompatibilityFixture(scenario.fixture);
      const source = await readFile(bruno(scenario.file), 'utf8');
      const variables: Record<string, string> = { baseUrl: '', ...scenario.variables?.(fixture.ids) };
      const { method, path, body } = resolve(source, variables);
      if (scenario.request) expect(documentValidator(document, scenario.request)(body)).toBe(true);
      const call = connect(app)[method](path);
      const response = await (body ? call.send(body) : call).expect(scenario.status);
      assertResponse(method, path, response.status, response.body, response.text);
    });
  }
});

// The table is the authored collection's inventory, made independently of the contract: the files on disk
// are listed here, so a request added to the collection without a row, or a row whose file is gone, fails.
// Each row is also tied to the operation its method and path name, with the request schema that operation
// takes, and uses every variable it passes. Nothing is regenerated, coerced or stripped: a request is
// resolved only by filling its variables and is sent as it reads.
describe('the authored Bruno collection is the table', () => {
  const requestFiles = async () => {
    const found: string[] = [];
    const walk = async (directory: string) => {
      for (const entry of await readdir(new URL(`../../../bruno/${directory}`, import.meta.url), {
        withFileTypes: true,
      })) {
        const relative = directory ? `${directory}/${entry.name}` : entry.name;
        if (entry.isDirectory()) {
          if (entry.name !== 'environments') await walk(relative);
        } else if (entry.name.endsWith('.bru')) found.push(relative);
      }
    };
    await walk('');
    return found.sort();
  };

  // The counts are the collection's inventory (27 request files, 13 with a body). The first
  // comparison catches a request and a row that drift apart; these hold the inventory to what was accounted for, and
  // show that the body is found at all.
  it('every authored request is a row, and every row is an authored request: 27 of them, 13 with a body', async () => {
    const files = await requestFiles();
    expect(files).toEqual(brunoRequests.map(row => row.file).sort());
    expect(files).toHaveLength(27);
    const withBody = [];
    for (const file of files) if (/^body:json \{/m.test(await readFile(bruno(file), 'utf8'))) withBody.push(file);
    expect(withBody).toHaveLength(13);
    expect(
      brunoRequests
        .filter(row => row.request)
        .map(row => row.file)
        .sort(),
    ).toEqual(withBody);
  });

  for (const scenario of brunoRequests) {
    it(`${scenario.file} names a registered operation with the status, body and request schema its row says, and uses every variable it passes`, async () => {
      const fixture = await createCompatibilityFixture(scenario.fixture);
      const source = await readFile(bruno(scenario.file), 'utf8');
      const variables: Record<string, string> = { baseUrl: '', ...scenario.variables?.(fixture.ids) };
      const request = resolve(source, variables);
      expect(association(scenario, request, fixture.ids).problems).toEqual([]);
      expect(unusedVariables(source, variables)).toEqual([]);
      expect(request.path).not.toContain('{{');
    });
  }

  // What a request needs from the environment that the environment doesn't declare. The collection's environment
  // names some variables and leaves them empty; the four below are in no environment, so run by hand in Bruno the
  // three requests that use them (items/move-item, items/update-item, projects/move-project) send them unresolved
  // until the collection's author sets them. The table supplies each from the fixture, so the automated check is
  // reproducible; the hand run is a limitation that the collection's author closes by declaring the four.
  it('names the variables the environment leaves undeclared, which the table supplies from the fixture', async () => {
    const environment = await readFile(bruno('environments/local.bru'), 'utf8');
    // Only the `vars { ... }` block declares, one `name: value` to a line.
    const block = environment.match(/^vars \{([^}]*)\}/m)?.[1] ?? '';
    const declared = new Set([...block.matchAll(/^\s*(\w+):/gm)].map(match => match[1]));
    expect(declared.size).toBeGreaterThan(0);
    const needed = new Set<string>();
    for (const scenario of brunoRequests) {
      const source = await readFile(bruno(scenario.file), 'utf8');
      for (const [, name] of source.matchAll(/\{\{(\w+)\}\}/g)) if (!declared.has(name)) needed.add(name);
    }
    expect([...needed].sort()).toEqual(['anchorId', 'nextProjectId', 'parentItemId', 'prevProjectId']);
  });

  // Positive controls, on the real files read in memory: each way an authored request can come apart from the
  // contract fails, and says what.
  describe('drift in an authored request fails, naming it', () => {
    const row = (file: string) => brunoRequests.find(scenario => scenario.file === file)!;
    const setup = async (file: string) => {
      const fixture = await createCompatibilityFixture(row(file).fixture);
      const variables: Record<string, string> = { baseUrl: '', ...row(file).variables?.(fixture.ids) };
      return { fixture, variables, source: await readFile(bruno(file), 'utf8') };
    };

    it('a body field of the wrong type fails its request schema', async () => {
      const { source, variables } = await setup('workflows/create-workflow.bru');
      const edited = source.replace('"projectId": "{{projectId}}"', '"projectId": 7');
      expect(documentValidator(document, 'WorkflowCreate')(resolve(edited, variables).body)).toBe(false);
      expect(documentValidator(document, 'WorkflowCreate')(resolve(source, variables).body)).toBe(true);
    });

    it('a variable the table no longer supplies is refused as unresolved', async () => {
      const { source, variables } = await setup('workflows/create-workflow.bru');
      const { projectId, ...without } = variables;
      void projectId;
      expect(() => resolve(source, without)).toThrow('Unresolved Bruno variable: projectId');
    });

    it('a variable a request no longer uses is named', async () => {
      const { source, variables } = await setup('workflows/create-workflow.bru');
      expect(unusedVariables(source.replace('{{templateId}}', 'x'), variables)).toEqual(['templateId']);
    });

    it('a request for a route the contract lacks, or a method it lacks, names no operation', async () => {
      const { source, variables, fixture } = await setup('workflows/create-workflow.bru');
      const scenario = row('workflows/create-workflow.bru');
      const moved = association(
        scenario,
        resolve(source.replace('/api/workflows', '/api/workflow'), variables),
        fixture.ids,
      );
      expect(moved.problems).toEqual(['post /api/workflow names no registered operation']);
      const put = association(scenario, resolve(source.replace(/^post \{/m, 'put {'), variables), fixture.ids);
      expect(put.problems).toEqual(['put /api/workflows names no registered operation']);
    });

    it('a body the operation does not take, a missing one and the wrong request schema are each named', async () => {
      const { source, variables, fixture } = await setup('workflows/create-workflow.bru');
      const scenario = row('workflows/create-workflow.bru');
      const read = await setup('workflows/get-workflow.bru');
      const withBody = { ...resolve(read.source, read.variables), body: { surprise: true } };
      expect(association(row('workflows/get-workflow.bru'), withBody, read.fixture.ids).problems).toEqual([
        'get /api/workflows/{id} takes no body, and the request has one',
      ]);
      const noBody = { ...resolve(source, variables), body: undefined };
      expect(association(scenario, noBody, fixture.ids).problems).toEqual([
        'post /api/workflows takes a WorkflowCreate, and the request has none',
      ]);
      expect(
        association({ ...scenario, request: 'WorkflowUpdate' }, resolve(source, variables), fixture.ids).problems,
      ).toEqual(['post /api/workflows takes a WorkflowCreate, and the table checks WorkflowUpdate']);
    });

    it('a status the operation does not register is named', async () => {
      const { source, variables, fixture } = await setup('workflows/create-workflow.bru');
      expect(
        association({ ...row('workflows/create-workflow.bru'), status: 202 }, resolve(source, variables), fixture.ids)
          .problems,
      ).toEqual(['post /api/workflows registers no 202']);
    });
  });
});
