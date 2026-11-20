import type { ColumnRow } from '../types';
import type { ColumnOrder, CreateColumnInput, UpdateColumnInput } from './transportTypes';
import { apiJson, apiVoid, type OkBody } from './shared';

export function createColumn(data: CreateColumnInput): Promise<ColumnRow> {
  return apiJson<OkBody<'createColumn', 201>>('/columns', { method: 'POST', body: data }, 'Failed to create column');
}

export function updateColumn(id: string, data: UpdateColumnInput): Promise<ColumnRow> {
  return apiJson<OkBody<'updateColumn'>>(`/columns/${id}`, { method: 'PUT', body: data }, 'Failed to update column');
}

export function reorderColumns(columnOrders: ColumnOrder[]): Promise<void> {
  return apiVoid('/columns/reorder', { method: 'PATCH', body: { columnOrders } }, 'Failed to reorder columns');
}

export function deleteColumn(id: string): Promise<void> {
  return apiVoid(`/columns/${id}`, { method: 'DELETE' }, 'Failed to delete column');
}
