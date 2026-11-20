import type { CreatedWorkflow, WorkflowWithDetails } from '../types';
import type { CreateWorkflowInput, WorkflowListResponse } from './transportTypes';
import { apiJson, apiVoid, type OkBody } from './shared';
export type { CreateWorkflowInput } from './transportTypes';

export function fetchWorkflows(): Promise<WorkflowListResponse> {
  return apiJson<OkBody<'listWorkflows'>>('/workflows', undefined, 'Failed to fetch workflows');
}

export function fetchWorkflow(id: string): Promise<WorkflowWithDetails> {
  return apiJson<OkBody<'getWorkflow'>>(`/workflows/${id}`, undefined, 'Failed to fetch workflow');
}

export function createWorkflow(data: CreateWorkflowInput): Promise<CreatedWorkflow> {
  return apiJson<OkBody<'createWorkflow', 201>>(
    '/workflows',
    { method: 'POST', body: data },
    'Failed to create workflow',
  );
}

export function deleteWorkflow(id: string): Promise<void> {
  return apiVoid(`/workflows/${id}`, { method: 'DELETE' }, 'Failed to delete workflow');
}
