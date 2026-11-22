// Characterizes the attachment list, create and delete routes as they behaved before they were
// registered in the contract (M4 Batch 1). Like `compatibilityCases.ts` it records exact outcomes,
// refusals included, without turning them into product rules: a name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and a name that starts
// with `CF7` is the missing-reference outcome that story decides (an item that names no row ends at the
// foreign key, a 500). It is captured to what the batch changes, which is no check: each success
// variant and refusal once, the order pairs a change could flip, and one probe of each open question's
// class per route. These cases carry no test-plan IDs, so none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const link = { type: 'link', label: 'A link', externalUrl: 'https://example.test/doc' };

const list = (
  name: string,
  target: FixtureName | 'missing',
  fixture: FixtureVariant = 'ordinary',
  status = 200,
): CompatibilityCase => ({
  name: `list: ${name}`,
  method: 'get',
  path: ids => `/api/attachments/item/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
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
  status = 204,
): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/attachments/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture,
});

export const attachmentCases: CompatibilityCase[] = [
  // ── List ──
  list('an item with attachments, in the order they were added', 'movingItem', 'item-attachments'),
  list('an item with none is an empty list', 'movingItem'),
  list('an id that names no item is a 404', 'missing', 'ordinary', 404),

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
  create('a numeric label is refused as mistyped', () => ({ type: 'link', label: 7 })),
  create('a null label is refused as mistyped', () => ({ type: 'link', label: null })),
  create('a link that is a number is refused as mistyped', () => ({ ...link, externalUrl: 7 })),
  create(
    'a null link and a null file path are stored as null',
    () => ({ ...link, externalUrl: null, filePath: null }),
    201,
  ),

  // ── Create: refusals and failures ──
  create('an empty body names both required fields', () => ({})),
  create('OQ18: an empty type is as good as none', () => ({ ...link, type: '' })),
  create('a label missing', () => ({ type: 'link' })),
  create('an array body is refused as not an object', () => []),
  create('an object label is refused as mistyped', () => ({ type: 'link', label: {} })),
  create('an id that names no item is a 404', () => link, 404, 'missing'),
  create('an id that names no item wins over a missing type', () => ({ label: 'A label' }), 404, 'missing'),
  create('a body that is an array wins over an id that names no item', () => [], 400, 'missing'),
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: f => `/api/attachments/item/${f.movingItem}`,
    status: 400,
  },

  // ── Delete ──
  remove('an attachment', 'attachment', 'item-attachments'),
  remove('an id that names no attachment is a 404', 'missing', 'ordinary', 404),
];
