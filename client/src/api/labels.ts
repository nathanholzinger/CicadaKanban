import type { Label } from '../types';
import type { AssignLabelInput, CreateLabelInput } from './transportTypes';
import { apiJson, apiVoid, type OkBody } from './shared';

export function fetchLabels(): Promise<Label[]> {
  return apiJson<OkBody<'listLabels'>>('/labels', undefined, 'Failed to fetch labels');
}

export function createLabel(data: CreateLabelInput): Promise<Label> {
  return apiJson<OkBody<'createLabel', 201>>('/labels', { method: 'POST', body: data }, 'Failed to create label');
}

export function deleteLabel(id: string): Promise<void> {
  return apiVoid(`/labels/${id}`, { method: 'DELETE' }, 'Failed to delete label');
}

export function fetchItemLabels(itemId: string): Promise<Label[]> {
  return apiJson<OkBody<'listItemLabels'>>(`/labels/item/${itemId}`, undefined, 'Failed to fetch item labels');
}

export function addLabelToItem(itemId: string, labelId: string): Promise<void> {
  const body: AssignLabelInput = { labelId };
  return apiVoid(`/labels/item/${itemId}`, { method: 'POST', body }, 'Failed to add label');
}

export function removeLabelFromItem(itemId: string, labelId: string): Promise<void> {
  return apiVoid(`/labels/item/${itemId}/${labelId}`, { method: 'DELETE' }, 'Failed to remove label');
}
