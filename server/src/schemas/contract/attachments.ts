// The attachment resource's contract: its schemas and the operations that carry them.

import { attachmentCreateSchema, attachmentListSchema, attachmentSchema } from '../attachments.js';
import {
  errorResponse,
  idPathParameter,
  itemIdPathParameter,
  okResponse,
  sizeRefusal,
  type ContractModule,
  type Operation,
} from './types.js';

const operations: Operation[] = [
  {
    method: 'get',
    path: '/api/attachments/item/{itemId}',
    operationId: 'listItemAttachments',
    parameters: [itemIdPathParameter],
    responses: { 200: okResponse('AttachmentList'), 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/attachments/item/{itemId}',
    operationId: 'createItemAttachment',
    body: 'AttachmentCreate',
    parameters: [itemIdPathParameter],
    responses: {
      201: okResponse('Attachment'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/attachments/{id}',
    operationId: 'deleteAttachment',
    parameters: [idPathParameter],
    responses: { 204: { description: 'The attachment is deleted' }, 404: errorResponse, 500: errorResponse },
  },
];

export const attachmentContract = {
  schemas: {
    AttachmentCreate: attachmentCreateSchema,
    Attachment: attachmentSchema,
    AttachmentList: attachmentListSchema,
  },
  inputOnly: [],
  operations,
} satisfies ContractModule;
