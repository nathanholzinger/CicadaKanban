// Valid API writes and existing references for the body, field and precedence cases.
// Setup uses the checked seed helpers; expected refusals belong in the specs.

import { expect, type APIRequestContext } from '@playwright/test';
import {
  addWorkphases,
  assignLabel,
  fetchDefaultBoard,
  fetchItem,
  fetchProject,
  seedAgent,
  seedAttachment,
  seedBareWorkflow,
  seedColumn,
  seedItem,
  seedItemType,
  seedLabel,
  seedProject,
} from './seed';
import { readApiJson } from './apiSurfaceState';

export interface ReadField {
  path: string;
  type: 'string' | 'boolean' | 'array' | 'number';
  valid: unknown;
  nullable?: boolean;
  accepted?: RegExp;
}

export interface ApiWrite {
  name: string;
  method: 'POST' | 'PUT' | 'PATCH';
  path: string;
  data: Record<string, unknown>;
  fields: ReadField[];
  target?: { id: string; resource: string };
}

const text = (path: string, valid = 'text', nullable = false): ReadField => ({ path, type: 'string', valid, nullable });
const ref = (path: string, valid: string, nullable = false): ReadField => text(path, valid, nullable);
const flag = (path: string): ReadField => ({ path, type: 'boolean', valid: false });

export async function seedApiWriteScenario(request: APIRequestContext) {
  const { project, workflow } = await seedBareWorkflow(request, 'API writes');
  const [w1, w2, w3] = await addWorkphases(request, workflow.id, ['W1', 'W2', 'W3']);
  const c1 = await seedColumn(request, workflow.id, w1.id);
  const c2 = await seedColumn(request, workflow.id, w2.id);
  const board = await fetchDefaultBoard(request, workflow.id);
  const otherProject = await seedProject(request, { name: 'X' });
  const agent = await seedAgent(request, {
    name: 'Agent',
    claudeProjectId: 'project',
    surface: 'chat',
    notes: 'notes',
    repoPath: 'repo',
  });
  const itemType = await seedItemType(request, { name: 'Scenario type', color: '#123456' });
  const parent = await seedItem(request, { title: 'Parent', projectId: project.id, workphaseId: w1.id });
  const item = await seedItem(request, {
    title: 'X',
    parentId: parent.id,
    workphaseId: w1.id,
    isAttached: false,
    description: 'description',
    assigneeType: 'agent',
    agentId: agent.id,
    type: itemType.id,
  });
  const peer = await seedItem(request, { title: 'Peer', projectId: project.id, workphaseId: w1.id });
  const label = await seedLabel(request, { name: 'Label', color: '#123456' });
  await assignLabel(request, parent.id, label.id);
  const attachment = await seedAttachment(request, parent.id, {
    type: 'link',
    label: 'Reference',
    externalUrl: 'https://example.com',
  });
  const templates = await readApiJson(request, '/workflow-templates');
  expect(templates.length).toBeGreaterThan(0);

  expect(await fetchItem(request, item.id)).toMatchObject({
    parentId: parent.id,
    projectId: project.id,
    workphaseId: w1.id,
    isAttached: 0,
    description: 'description',
    assigneeType: 'agent',
    agentId: agent.id,
    type: itemType.id,
  });
  expect(await fetchProject(request, otherProject.id)).toMatchObject({ parentId: null, workflows: [] });
  expect(await readApiJson(request, `/workflows/${workflow.id}`)).toMatchObject({
    workphases: [
      expect.objectContaining({ id: w1.id, position: 1 }),
      expect.objectContaining({ id: w2.id, position: 2 }),
      expect.objectContaining({ id: w3.id, position: 3 }),
    ],
  });
  expect(board.columns.map(column => column.id)).toEqual([c1.id, c2.id]);
  expect(await readApiJson(request, `/attachments/item/${item.id}`)).toEqual([]);
  expect(await readApiJson(request, `/labels/item/${item.id}`)).toEqual([]);

  const itemCreate = {
    title: 'Created',
    projectId: project.id,
    parentId: parent.id,
    workphaseId: w1.id,
    type: itemType.id,
    agentId: agent.id,
    isAttached: false,
    description: 'description',
    assigneeType: 'agent',
  };
  const itemEdit = {
    title: 'Edited',
    description: 'description',
    assigneeType: 'agent',
    agentId: agent.id,
    parentId: parent.id,
    isAttached: false,
  };
  const itemMove = { workphaseId: w1.id, parentId: parent.id, isAttached: false, anchorId: peer.id, side: 'before' };
  const itemTarget = { id: item.id, resource: 'item' };
  const writes: ApiWrite[] = [
    {
      name: 'item create',
      method: 'POST',
      path: '/items',
      data: itemCreate,
      fields: [
        text('title'),
        text('description', 'description', true),
        text('assigneeType', 'agent', true),
        ref('type', itemType.id, true),
        ref('parentId', parent.id, true),
        ref('projectId', project.id, true),
        ref('agentId', agent.id, true),
        ref('workphaseId', w1.id, true),
        flag('isAttached'),
        ref('anchorId', peer.id, true),
        text('side', 'before', true),
      ],
    },
    {
      name: 'item edit',
      method: 'PUT',
      path: `/items/${item.id}`,
      data: itemEdit,
      target: itemTarget,
      fields: [
        text('title'),
        ref('workphaseId', w1.id, true),
        text('description', 'description', true),
        text('assigneeType', 'agent', true),
        ref('agentId', agent.id, true),
        ref('parentId', parent.id, true),
        flag('isAttached'),
      ],
    },
    {
      name: 'item move',
      method: 'PATCH',
      path: `/items/${item.id}/move`,
      data: itemMove,
      target: itemTarget,
      fields: [
        ref('parentId', parent.id, true),
        flag('isAttached'),
        ref('workphaseId', w1.id, true),
        ref('anchorId', peer.id, true),
        text('side', 'before', true),
      ],
    },
    {
      name: 'comment create',
      method: 'POST',
      path: `/items/${item.id}/comments`,
      data: { content: 'Comment' },
      target: itemTarget,
      fields: [text('content')],
    },
    {
      name: 'project create',
      method: 'POST',
      path: '/projects',
      data: { name: 'Created', description: 'description', parentId: project.id },
      fields: [
        text('name'),
        text('description', 'description', true),
        ref('parentId', project.id, true),
        ref('anchorId', otherProject.id, true),
        text('side', 'after', true),
      ],
    },
    {
      name: 'project edit',
      method: 'PUT',
      path: `/projects/${otherProject.id}`,
      data: { name: 'Edited', description: 'description', parentId: project.id },
      target: { id: otherProject.id, resource: 'project' },
      fields: [text('name'), text('description', 'description', true), ref('parentId', project.id, true)],
    },
    {
      name: 'project move',
      method: 'PATCH',
      path: `/projects/${otherProject.id}/move`,
      data: { parentId: null, anchorId: project.id, side: 'after' },
      target: { id: otherProject.id, resource: 'project' },
      fields: [ref('parentId', project.id, true), ref('anchorId', project.id, true), text('side', 'after', true)],
    },
    {
      name: 'workflow create',
      method: 'POST',
      path: '/workflows',
      data: { name: 'Created', projectId: otherProject.id, description: 'description' },
      fields: [
        text('name'),
        text('description', 'description', true),
        ref('projectId', otherProject.id),
        ref('templateId', templates[0].id, true),
        ref('sourceWorkflowId', workflow.id, true),
      ],
    },
    {
      name: 'workflow edit',
      method: 'PUT',
      path: `/workflows/${workflow.id}`,
      data: { name: 'Edited', description: 'description' },
      target: { id: workflow.id, resource: 'workflow' },
      fields: [text('name'), text('description', 'description', true)],
    },
    {
      name: 'workphase create',
      method: 'POST',
      path: '/workphases',
      data: { workflowId: workflow.id, name: 'Created', triggersNotification: false },
      fields: [ref('workflowId', workflow.id), text('name'), flag('triggersNotification')],
    },
    {
      name: 'workphase edit',
      method: 'PUT',
      path: `/workphases/${w1.id}`,
      data: { name: 'Edited', triggersNotification: false },
      target: { id: w1.id, resource: 'workphase' },
      fields: [text('name'), flag('triggersNotification')],
    },
    {
      name: 'board create',
      method: 'POST',
      path: '/boards',
      data: { workflowId: workflow.id, name: 'Created' },
      fields: [ref('workflowId', workflow.id), text('name')],
    },
    {
      name: 'board edit',
      method: 'PUT',
      path: `/boards/${board.id}`,
      data: { name: 'Edited', showAttachedChildren: false },
      target: { id: board.id, resource: 'board' },
      fields: [text('name'), flag('showAttachedChildren')],
    },
    {
      name: 'column create',
      method: 'POST',
      path: '/columns',
      data: {
        boardId: board.id,
        startWorkphaseId: w3.id,
        endWorkphaseId: w3.id,
        displayMode: 'expanded',
        name: 'Created',
      },
      fields: [
        ref('boardId', board.id),
        ref('startWorkphaseId', w3.id),
        ref('endWorkphaseId', w3.id),
        text('displayMode', 'expanded'),
        text('name', 'Created', true),
      ],
    },
    {
      name: 'column edit',
      method: 'PUT',
      path: `/columns/${c1.id}`,
      data: { startWorkphaseId: w1.id, endWorkphaseId: w1.id, displayMode: 'expanded', name: 'Edited' },
      target: { id: c1.id, resource: 'column' },
      fields: [
        ref('startWorkphaseId', w1.id),
        ref('endWorkphaseId', w1.id),
        text('displayMode', 'expanded'),
        text('name', 'Edited', true),
      ],
    },
    {
      name: 'agent create',
      method: 'POST',
      path: '/agents',
      data: { name: 'Created', claudeProjectId: 'project', surface: 'chat', notes: 'notes', repoPath: 'repo' },
      fields: [
        text('name'),
        text('claudeProjectId'),
        text('surface', 'chat'),
        text('notes', 'notes', true),
        text('repoPath', 'repo', true),
      ],
    },
    {
      name: 'agent edit',
      method: 'PUT',
      path: `/agents/${agent.id}`,
      data: { name: 'Edited', claudeProjectId: 'project', surface: 'chat', notes: 'notes', repoPath: 'repo' },
      target: { id: agent.id, resource: 'agent' },
      fields: [
        text('name'),
        text('claudeProjectId'),
        text('surface', 'chat'),
        text('notes', 'notes', true),
        text('repoPath', 'repo', true),
      ],
    },
    {
      name: 'attachment create',
      method: 'POST',
      path: `/attachments/item/${item.id}`,
      data: { type: 'link', label: 'Created', externalUrl: 'https://example.com', filePath: 'file' },
      target: itemTarget,
      fields: [
        text('type', 'link'),
        text('label'),
        text('externalUrl', 'https://example.com', true),
        text('filePath', 'file', true),
      ],
    },
    {
      name: 'item type create',
      method: 'POST',
      path: '/item-types',
      data: { name: 'Created type', color: '#123456' },
      fields: [text('name'), text('color', '#123456', true)],
    },
    {
      name: 'item type edit',
      method: 'PUT',
      path: `/item-types/${itemType.id}`,
      data: { name: itemType.name, color: '#123456' },
      target: { id: itemType.id, resource: 'item type' },
      fields: [text('name'), text('color', '#123456', true)],
    },
    {
      name: 'label create',
      method: 'POST',
      path: '/labels',
      data: { name: 'Created', color: '#123456' },
      fields: [text('name'), text('color')],
    },
    {
      name: 'label assignment',
      method: 'POST',
      path: `/labels/item/${item.id}`,
      data: { labelId: label.id },
      target: itemTarget,
      fields: [ref('labelId', label.id)],
    },
  ];
  for (const [entity, ids] of [
    ['workphase', [w1.id, w2.id]],
    ['column', [c1.id, c2.id]],
  ] as const) {
    const field = `${entity}Orders`;
    const orders = ids.map((id, index) => ({ id, position: 2 - index }));
    writes.push({
      name: `${entity} reorder`,
      method: 'PATCH',
      path: `/${entity}s/reorder`,
      data: { [field]: orders },
      fields: [
        { path: field, type: 'array', valid: orders },
        ref(`${field}.0.id`, ids[0]),
        { path: `${field}.0.position`, type: 'number', valid: 2, accepted: /numeric/ },
      ],
    });
  }
  return {
    project,
    otherProject,
    workflow,
    w1,
    w2,
    w3,
    board,
    c1,
    c2,
    parent,
    item,
    peer,
    agent,
    label,
    attachment,
    itemType,
    writes,
  };
}

export type ApiWriteScenario = Awaited<ReturnType<typeof seedApiWriteScenario>>;

export function withField(write: ApiWrite, path: string, value: unknown): Record<string, unknown> {
  const data = structuredClone(write.data);
  const parts = path.split('.');
  let target = data;
  for (const key of parts.slice(0, -1)) target = target[key] as Record<string, unknown>;
  target[parts[parts.length - 1]] = value;
  return data;
}
