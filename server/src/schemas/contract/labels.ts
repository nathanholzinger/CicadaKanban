// The label resource's contract: its schemas and the operations that carry them, the item label
// assignments included.

import { labelAssignSchema, labelCreateSchema, labelListSchema, labelSchema } from '../labels.js';
import {
  errorResponse,
  idPathParameter,
  itemIdPathParameter,
  labelIdPathParameter,
  okResponse,
  sizeRefusal,
  type ContractModule,
  type Operation,
} from './types.js';

const operations: Operation[] = [
  {
    method: 'get',
    path: '/api/labels',
    operationId: 'listLabels',
    parameters: [],
    responses: { 200: okResponse('LabelList'), 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/labels',
    operationId: 'createLabel',
    body: 'LabelCreate',
    parameters: [],
    responses: { 201: okResponse('Label'), 400: errorResponse, 413: sizeRefusal, 500: errorResponse },
  },
  {
    method: 'delete',
    path: '/api/labels/{id}',
    operationId: 'deleteLabel',
    parameters: [idPathParameter],
    responses: {
      204: { description: 'The label is deleted, and so are its assignments' },
      404: errorResponse,
      500: errorResponse,
    },
  },
  {
    method: 'get',
    path: '/api/labels/item/{itemId}',
    operationId: 'listItemLabels',
    parameters: [itemIdPathParameter],
    responses: { 200: okResponse('LabelList'), 404: errorResponse, 500: errorResponse },
  },
  {
    method: 'post',
    path: '/api/labels/item/{itemId}',
    operationId: 'assignItemLabel',
    body: 'LabelAssign',
    parameters: [itemIdPathParameter],
    responses: {
      201: { schema: 'Success', description: 'The label is assigned, or the item already had it' },
      400: errorResponse,
      404: errorResponse,
      413: sizeRefusal,
      500: errorResponse,
    },
  },
  {
    method: 'delete',
    path: '/api/labels/item/{itemId}/{labelId}',
    operationId: 'unassignItemLabel',
    parameters: [itemIdPathParameter, labelIdPathParameter],
    responses: {
      204: { description: 'The label is unassigned, or the item lacked it' },
      404: errorResponse,
      500: errorResponse,
    },
  },
];

export const labelContract = {
  schemas: {
    LabelCreate: labelCreateSchema,
    LabelAssign: labelAssignSchema,
    Label: labelSchema,
    LabelList: labelListSchema,
  },
  inputOnly: [],
  operations,
} satisfies ContractModule;
