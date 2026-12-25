// The item resource's contract: its schemas and the operations that carry them.

import {
  activitySchema,
  commentCreatedSchema,
  commentCreateSchema,
  itemChildSchema,
  itemCreateSchema,
  itemDetailSchema,
  itemMoveFieldsSchema,
  itemMoveSchema,
  itemSchema,
  itemStatusSchema,
  itemUpdateSchema,
  trackingModeSchema,
  itemWriteSchema,
} from '../items.js';
import {
  errorResponse,
  idPathParameter,
  okResponse,
  sizeRefusal,
  type ContractModule,
  type Operation,
} from './types.js';

const operations: Operation[] = [
  {
    method: 'get',
    path: '/api/items/{id}',
    operationId: 'getItem',
    parameters: [idPathParameter],
    responses: { 200: okResponse('ItemDetail'), 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/items',
    operationId: 'createItem',
    body: 'ItemCreate',
    parameters: [],
    responses: { 201: okResponse('ItemWrite'), 400: errorResponse, 413: sizeRefusal, 500: errorResponse },
  },
  {
    method: 'put',
    path: '/api/items/{id}',
    operationId: 'updateItem',
    body: 'ItemUpdate',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('ItemWrite'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'patch',
    path: '/api/items/{id}/move',
    operationId: 'moveItem',
    body: 'ItemMove',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('ItemWrite'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'post',
    path: '/api/items/{id}/comments',
    operationId: 'createItemComment',
    body: 'CommentCreate',
    parameters: [idPathParameter],
    responses: {
      201: okResponse('CommentCreated'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/items/{id}',
    operationId: 'deleteItem',
    parameters: [idPathParameter],
    responses: {
      204: { description: 'The item and its descendants are deleted' },
      404: errorResponse,
      500: errorResponse,
    },
  },
];

export const itemContract = {
  schemas: {
    ItemMoveFields: itemMoveFieldsSchema,
    ItemMove: itemMoveSchema,
    ItemCreate: itemCreateSchema,
    ItemUpdate: itemUpdateSchema,
    CommentCreate: commentCreateSchema,
    CommentCreated: commentCreatedSchema,
    ItemStatus: itemStatusSchema,
    TrackingMode: trackingModeSchema,
    Item: itemSchema,
    ItemChild: itemChildSchema,
    ItemDetail: itemDetailSchema,
    ItemWrite: itemWriteSchema,
    Activity: activitySchema,
  },
  inputOnly: ['ItemMoveFields'],
  operations,
} satisfies ContractModule;
