import type { ItemType } from '../types';
import type { CreateItemTypeInput, UpdateItemTypeInput } from './transportTypes';
import { apiJson, apiVoid, type OkBody } from './shared';

export function fetchItemTypes(): Promise<ItemType[]> {
  return apiJson<OkBody<'listItemTypes'>>('/item-types', undefined, 'Failed to fetch item types');
}

export function createItemType(data: CreateItemTypeInput): Promise<ItemType> {
  return apiJson<OkBody<'createItemType', 201>>(
    '/item-types',
    { method: 'POST', body: data },
    'Failed to create item type',
  );
}

export function updateItemType(id: string, data: UpdateItemTypeInput): Promise<ItemType> {
  return apiJson<OkBody<'updateItemType'>>(
    `/item-types/${id}`,
    { method: 'PUT', body: data },
    'Failed to update item type',
  );
}

export function deleteItemType(id: string): Promise<void> {
  return apiVoid(`/item-types/${id}`, { method: 'DELETE' }, 'Failed to delete item type');
}
