import type { WorkflowTemplate } from '../types';
import { apiJson, type OkBody } from './shared';

export function fetchWorkflowTemplates(): Promise<WorkflowTemplate[]> {
  return apiJson<OkBody<'listWorkflowTemplates'>>(
    '/workflow-templates',
    undefined,
    'Failed to fetch workflow templates',
  );
}
