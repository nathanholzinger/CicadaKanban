// Characterizes the attachment list, create and delete routes as they behaved before they were
// registered in the contract (M4 Batch 1). Like `compatibilityCases.ts` it records exact outcomes,
// refusals included, without turning them into product rules: a name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and a name that starts
// with `CF7` is the missing-reference outcome that story decides (an item that names no row ends at the
// foreign key, a 500). It is captured to what the batch changes, which is no check: each success
// variant and refusal once, the order pairs a change could flip, and one probe of each open question's
// class per route. These cases carry no test-plan IDs, so none claims coverage of a case.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const link = { type: 'link', label: 'A link', externalUrl: 'https://example.test/doc' };

const list = (
  name: string,
  target: FixtureName | 'missing',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `list: ${name}`,
  method: 'get',
  path: ids => `/api/attachments/item/${target === 'missing' ? 'missing' : ids[target]}`,
  status: 200,
  fixture,
});

const create = (
  name: string,
  body: Body,
  status = 400,
  target: FixtureName | 'missing' = 'movingItem',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: ids => `/api/attachments/item/${target === 'missing' ? 'missing' : ids[target]}`,
  body,
  status,
  fixture,
});

const remove = (
  name: string,
  target: FixtureName | 'missing',
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/attachments/${target === 'missing' ? 'missing' : ids[target]}`,
  status: 204,
  fixture,
});

export const attachmentCases: CompatibilityCase[] = [
  // ── List ──
  list('an item with attachments, in the order they were added', 'movingItem', 'item-attachments'),
  list('an item with none is an empty list', 'movingItem'),
  list('an id that names no item is an empty list', 'missing'),

  // ── Create: what it stores ──
  create('a type, a label and a link', () => link, 201),
  create('a file path', () => ({ type: 'local_file', label: 'A file', filePath: 'C:\\Docs\\notes.md' }), 201),
  create('a type that is not one the UI offers is stored', () => ({ type: 'anything', label: 'A label' }), 201),
  create('metadata is stored as a JSON string', () => ({ ...link, metadata: { pages: 3, tags: ['a'] } }), 201),
  create(
    'empty metadata, an empty link and an empty file path are stored as null',
    () => ({
      type: 'link',
      label: 'A label',
      externalUrl: '',
      filePath: '',
      metadata: '',
    }),
    201,
  ),
  create(
    'an id, a timestamp, an item and an unknown field are ignored',
    f => ({
      ...link,
      id: 'chosen-id',
      createdAt: 1,
      itemId: f.foreignItem,
      surprise: true,
    }),
    201,
  ),
  create('OQ12: a numeric label is stored as text', () => ({ type: 'link', label: 7 }), 201),

  // ── Create: refusals and failures ──
  create('an empty body names both required fields', () => ({})),
  create('OQ18: an empty type is as good as none', () => ({ ...link, type: '' })),
  create('a label missing', () => ({ type: 'link' })),
  create('OQ16: an array body names neither', () => []),
  create('OQ6: an object label reaches the database binding', () => ({ type: 'link', label: {} }), 500),
  create('CF7: an id that names no item ends at the foreign key', () => link, 500, 'missing'),
  create('a missing type wins over an id that names no item', () => ({ label: 'A label' }), 400, 'missing'),
  {
    name: 'create: missing body reaches the global error handler',
    method: 'post',
    path: f => `/api/attachments/item/${f.movingItem}`,
    status: 500,
  },

  // ── Delete ──
  remove('an attachment', 'attachment', 'item-attachments'),
  remove('an id that names no attachment is as good as one that does', 'missing'),
];
