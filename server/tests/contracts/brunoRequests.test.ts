// Each authored Bruno request for an operation the contract registers: its body meets the request
// schema, it runs against the real route as written, and its answer meets the response schema. A
// request that no longer fits the contract fails here, with the file named.

import { readFile } from 'node:fs/promises';
import { describe, it, expect } from 'vitest';
import { app } from '../../src/index.js';
import type { FixtureIds, FixtureVariant } from './compatibilityCases.js';
import { createCompatibilityFixture } from './compatibilityHarness.js';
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

describe('authored Bruno requests', () => {
  for (const scenario of brunoRequests) {
    it(`the authored Bruno request ${scenario.file} validates and runs without edits`, async () => {
      const fixture = await createCompatibilityFixture(scenario.fixture);
      const source = await readFile(new URL(`../../../bruno/${scenario.file}`, import.meta.url), 'utf8');
      const variables: Record<string, string> = { baseUrl: '', ...scenario.variables?.(fixture.ids) };
      const resolved = source.replace(/\{\{(\w+)\}\}/g, (_match, name: string) => {
        if (!(name in variables)) throw new Error(`Unresolved Bruno variable: ${name}`);
        return variables[name];
      });
      const [, method, path] = resolved.match(/^(get|post|put|patch|delete) \{\s*url: (.+)/m)!;
      const bodyText = resolved.match(/body:json \{\s*([\s\S]*?)\n\}/)?.[1];
      const body = bodyText ? JSON.parse(bodyText) : undefined;
      if (scenario.request) expect(documentValidator(document, scenario.request)(body)).toBe(true);
      const call = connect(app)[method as 'get' | 'post' | 'put' | 'patch' | 'delete'](path.trim());
      const response = await (body ? call.send(body) : call).expect(scenario.status);
      assertResponse(method, path.trim(), response.status, response.body, response.text);
    });
  }
});
