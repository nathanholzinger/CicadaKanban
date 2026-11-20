import type { Workphase, ColumnRow } from '../types';
import type { CreateWorkphaseInput, UpdateWorkphaseInput, WorkphaseOrder } from './transportTypes';
import { apiJson, apiRequest, apiVoid, type OkBody } from './shared';

export function createWorkphase(data: CreateWorkphaseInput): Promise<Workphase> {
  return apiJson<OkBody<'createWorkphase', 201>>(
    '/workphases',
    { method: 'POST', body: data },
    'Failed to create workphase',
  );
}

export function updateWorkphase(id: string, data: UpdateWorkphaseInput): Promise<Workphase> {
  return apiJson<OkBody<'updateWorkphase'>>(
    `/workphases/${id}`,
    { method: 'PUT', body: data },
    'Failed to update workphase',
  );
}

export type WorkphaseDeleteReport = {
  shrunkColumns: ColumnRow[];
  deletedColumns: ColumnRow[];
};

// Deleting a workphase can shrink or remove board columns that covered it —
// returns that report (200) or null when nothing needed adjusting (204). Uses
// apiRequest directly (not apiJson/apiVoid) since which of those two shapes
// applies depends on the response status, not just the request.
export async function deleteWorkphase(id: string): Promise<WorkphaseDeleteReport | null> {
  const res = await apiRequest(`/workphases/${id}`, { method: 'DELETE' }, 'Failed to delete workphase');
  if (res.status === 204) return null;
  const report: OkBody<'deleteWorkphase'> = await res.json();
  return report;
}

export function reorderWorkphases(workphaseOrders: WorkphaseOrder[]): Promise<void> {
  return apiVoid('/workphases/reorder', { method: 'PATCH', body: { workphaseOrders } }, 'Failed to reorder workphases');
}
