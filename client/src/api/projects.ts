import type { Project } from '../types';
import { apiJson, apiVoid, type OkBody } from './shared';
import type { CreateProjectInput, MoveProjectInput, ProjectWriteResponse, UpdateProjectInput } from './transportTypes';
export type { CreateProjectInput, MoveProjectInput, ProjectWriteResponse, UpdateProjectInput } from './transportTypes';

export function fetchProjectDepthCap(): Promise<number> {
  return apiJson<OkBody<'getProjectDepthCap'>>(
    '/projects/depth-cap',
    undefined,
    'Failed to fetch the project depth cap',
  ).then(body => body.projectDepthCap);
}

export function fetchProjects(): Promise<Project[]> {
  return apiJson<OkBody<'listProjects'>>('/projects', undefined, 'Failed to fetch projects');
}

export function createProject(data: CreateProjectInput): Promise<ProjectWriteResponse> {
  return apiJson<OkBody<'createProject', 201>>('/projects', { method: 'POST', body: data }, 'Failed to create project');
}

export function updateProject(id: string, data: UpdateProjectInput): Promise<ProjectWriteResponse> {
  return apiJson<OkBody<'updateProject'>>(`/projects/${id}`, { method: 'PUT', body: data }, 'Failed to update project');
}

export function deleteProject(id: string): Promise<void> {
  return apiVoid(`/projects/${id}`, { method: 'DELETE' }, 'Failed to delete project');
}

// Reposition and/or reparent a single project. Never computes or sends a
// final position value — the server always resolves it against true
// current sibling data (see positionResolver.ts); prevId/nextId just name
// this project's resulting predecessor/successor, with both omitted meaning
// "append to the end," never "the scope is empty."
export function moveProject(id: string, data: MoveProjectInput): Promise<ProjectWriteResponse> {
  return apiJson<OkBody<'moveProject'>>(
    `/projects/${id}/move`,
    { method: 'PATCH', body: data },
    'Failed to move project',
  );
}
