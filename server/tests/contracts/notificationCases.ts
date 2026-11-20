// Characterizes the notification list and the two reads as they behaved before they were registered in
// the contract (M4 Batch 2). Like `compatibilityCases.ts` it records exact outcomes without turning
// them into product rules. A notification is made by a move into a notifying workphase, so the
// `notifications` fixture variant moves three items at three times, and reads the third. None of these
// cases carries a test-plan ID, so none claims coverage of a case.

import type { CompatibilityCase, FixtureName, FixtureVariant } from './compatibilityCases.js';

const readOne = (
  name: string,
  target: FixtureName | 'missing',
  status = 200,
  fixture: FixtureVariant = 'notifications',
): CompatibilityCase => ({
  name: `read: ${name}`,
  method: 'patch',
  path: ids => `/api/notifications/${target === 'missing' ? 'missing' : ids[target]}/read`,
  status,
  fixture,
});

export const notificationCases: CompatibilityCase[] = [
  // ── List ──
  { name: 'list: no notifications is an empty list', method: 'get', path: () => '/api/notifications', status: 200 },
  {
    name: 'list: the unread ones, newest first, and not the read one',
    method: 'get',
    path: () => '/api/notifications',
    status: 200,
    fixture: 'notifications',
  },

  // ── Read one ──
  readOne('an unread notification', 'notification'),
  readOne('a notification already read is a success', 'readNotification'),
  readOne('an id that names no notification', 'missing', 404),

  // ── Read all ──
  {
    name: 'read all: every notification, the read one too',
    method: 'patch',
    path: () => '/api/notifications/read-all',
    status: 200,
    fixture: 'notifications',
  },
  {
    name: 'read all: no notifications is a success that writes nothing',
    method: 'patch',
    path: () => '/api/notifications/read-all',
    status: 200,
  },
];
