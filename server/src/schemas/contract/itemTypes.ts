// The item type resource's contract: its schemas and the operations that carry them.

import { itemTypeCreateSchema, itemTypeListSchema, itemTypeSchema, itemTypeUpdateSchema } from '../itemTypes.js';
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
    path: '/api/item-types',
    operationId: 'listItemTypes',
    parameters: [],
    responses: { 200: okResponse('ItemTypeList'), 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/item-types',
    operationId: 'createItemType',
    body: 'ItemTypeCreate',
    parameters: [],
    responses: { 201: okResponse('ItemType'), 400: errorResponse, 413: sizeRefusal, 500: errorResponse },
  },
  {
    method: 'put',
    path: '/api/item-types/{id}',
    operationId: 'updateItemType',
    body: 'ItemTypeUpdate',
    parameters: [idPathParameter],
    responses: {
      200: okResponse('ItemType'),
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/item-types/{id}',
    operationId: 'deleteItemType',
    parameters: [idPathParameter],
    responses: {
      204: { description: 'The item type is deleted, and the items of that type are left with none' },
      404: errorResponse,
      500: errorResponse,
    },
  },
];

export const itemTypeContract = {
  schemas: {
    ItemTypeCreate: itemTypeCreateSchema,
    ItemTypeUpdate: itemTypeUpdateSchema,
    ItemType: itemTypeSchema,
    ItemTypeList: itemTypeListSchema,
  },
  inputOnly: [],
  operations,
} satisfies ContractModule;
