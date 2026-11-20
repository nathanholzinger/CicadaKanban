// The notification resource's contract: its schemas and the operations that carry them.

import { notificationListSchema, notificationSchema } from '../notifications.js';
import { errorResponse, idPathParameter, okResponse, type ContractModule, type Operation } from './types.js';

const operations: Operation[] = [
  {
    method: 'get',
    path: '/api/notifications',
    operationId: 'listNotifications',
    parameters: [],
    responses: {
      200: { schema: 'NotificationList', description: 'The unread notifications, newest first' },
      500: errorResponse,
    },
  },
  {
    method: 'patch',
    path: '/api/notifications/read-all',
    operationId: 'readAllNotifications',
    parameters: [],
    responses: { 200: okResponse('Success'), 500: errorResponse },
  },
  {
    method: 'patch',
    path: '/api/notifications/{id}/read',
    operationId: 'readNotification',
    parameters: [idPathParameter],
    responses: { 200: okResponse('Success'), 404: errorResponse, 500: errorResponse },
  },
];

export const notificationContract = {
  schemas: { Notification: notificationSchema, NotificationList: notificationListSchema },
  inputOnly: [],
  operations,
} satisfies ContractModule;
