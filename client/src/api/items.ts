import { apiJson, apiVoid, type OkBody } from './shared';
import type {
  CreateItemInput,
  ItemDetailResponse,
  ItemWriteResponse,
  MoveItemInput,
  UpdateItemInput,
} from './transportTypes';
export type { CreateItemInput, ItemWriteResponse, MoveItemInput, UpdateItemInput } from './transportTypes';

export function fetchItem(id: string): Promise<ItemDetailResponse> {
  return apiJson<OkBody<'getItem'>>(`/items/${id}`, undefined, 'Failed to fetch item');
}

// Every item write (POST / PUT / PATCH move) answers with the fresh row and,
// when a lazy reindex renumbered other rows in the same transaction, the
// `reindexed` pairs. Fold it into the board with
// `itemWriteReconciliation.ts::completeItemWrite`.

export function createItem(data: CreateItemInput): Promise<ItemWriteResponse> {
  return apiJson<OkBody<'createItem', 201>>('/items', { method: 'POST', body: data }, 'Failed to create item');
}

export function updateItem(id: string, data: UpdateItemInput): Promise<ItemWriteResponse> {
  return apiJson<OkBody<'updateItem'>>(`/items/${id}`, { method: 'PUT', body: data }, 'Failed to update item');
}

// Placement is {anchorId, side}, resolved server-side against true current
// data, never a client-computed value; no request names a final position
// (wiki positioning §2).
//
// `parentId` (null = make top-level) and `isAttached` ride along with the
// placement fields (`workphaseId`, `anchorId`, `side`) and commit in the same
// transaction — the shape the board's attach/detach gestures send. Omitting
// `isAttached` keeps the item's current state. `projectId` is never sent: a
// cross-project parent derives and cascades it server-side
// (wiki item-attachment §9).
//
// The server also accepts a `scopeWorkphaseIds` field, which has no effect
// on scope; this type leaves it out.

export function moveItem(id: string, data: MoveItemInput): Promise<ItemWriteResponse> {
  return apiJson<OkBody<'moveItem'>>(`/items/${id}/move`, { method: 'PATCH', body: data }, 'Failed to move item');
}

export function deleteItem(id: string): Promise<void> {
  return apiVoid(`/items/${id}`, { method: 'DELETE' }, 'Failed to delete item');
}
