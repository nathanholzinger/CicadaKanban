import type { Attachment } from '../types';
import type { CreateAttachmentInput } from './transportTypes';
import { apiJson, apiVoid } from './shared';

// The rows stay the hand-written `Attachment`, whose type is the four the UI offers where the wire's is a
// string; `generationBoundary.test.ts` checks the two agree otherwise.
export function fetchAttachments(itemId: string): Promise<Attachment[]> {
  return apiJson(`/attachments/item/${itemId}`, undefined, 'Failed to fetch attachments');
}

export function createAttachment(itemId: string, data: CreateAttachmentInput): Promise<Attachment> {
  return apiJson(`/attachments/item/${itemId}`, { method: 'POST', body: data }, 'Failed to create attachment');
}

export function deleteAttachment(id: string): Promise<void> {
  return apiVoid(`/attachments/${id}`, { method: 'DELETE' }, 'Failed to delete attachment');
}
