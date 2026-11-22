// Characterizes the item type create, edit and delete routes, and the list, as they behaved before
// their checks moved to schemas (M4 Batch 1). Like `compatibilityCases.ts` it records exact outcomes,
// refusals included, without turning them into product rules: a name that starts with `OQn` is
// behavior that looks wrong, kept as it is until a later story rules on it, and changing its
// snapshot is that story's deliberate act. It is captured to what the batch changes: each success
// variant and refusal once, the input forms of the one field whose check moves (an edit's name), the
// order pairs a parse change could flip, and one probe of each open question's class per route. These
// cases carry no test-plan IDs, so none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const create = (name: string, body: Body, status = 400): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/item-types',
  body,
  status,
});

const edit = (
  name: string,
  body: Body,
  status = 200,
  target: FixtureName | 'missing' = 'itemType',
): CompatibilityCase => ({
  name: `edit: ${name}`,
  method: 'put',
  path: ids => `/api/item-types/${target === 'missing' ? 'missing' : ids[target]}`,
  body,
  status,
});

const remove = (
  name: string,
  target: FixtureName | 'missing',
  status = 204,
  fixture: FixtureVariant = 'ordinary',
): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/item-types/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture,
});

export const itemTypeCases: CompatibilityCase[] = [
  // ── List ──
  { name: 'list: the seeded types and the fixture one', method: 'get', path: () => '/api/item-types', status: 200 },

  // ── Create: what it stores ──
  create('a name alone has no color', () => ({ name: 'Bug' }), 201),
  create('a name and a color', () => ({ name: 'Bug', color: '#ff0000' }), 201),
  create('a name is trimmed', () => ({ name: '  Padded  ' }), 201),
  create('a null color is stored as null', () => ({ name: 'Bug', color: null }), 201),
  create('an empty color is stored as it came', () => ({ name: 'Bug', color: '' }), 201),
  create(
    'an id, a timestamp and an unknown field are ignored',
    () => ({
      name: 'Bug',
      id: 'chosen-id',
      createdAt: 1,
      surprise: true,
    }),
    201,
  ),
  create('a numeric color is refused as mistyped', () => ({ name: 'Bug', color: 7 })),

  // ── Create: refusals and failures ──
  create('an empty body', () => ({})),
  create('a name of only spaces', () => ({ name: '   ' })),
  create('a null name', () => ({ name: null })),
  create('an array body is refused as not an object', () => []),
  create('a numeric name is refused as mistyped', () => ({ name: 7 })),
  create('an object color is refused as mistyped', () => ({ name: 'Bug', color: {} })),
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/item-types',
    status: 400,
  },

  // ── Edit: what it stores ──
  edit('a name alone keeps the color', () => ({ name: 'Renamed' })),
  edit('a color alone keeps the name', () => ({ color: '#0000ff' })),
  edit('a name and a color', () => ({ name: 'Renamed', color: '#0000ff' })),
  edit('a name is trimmed', () => ({ name: '  Padded  ' })),
  edit('a null color clears it', () => ({ color: null })),
  edit('an empty color is stored as it came', () => ({ color: '' })),
  edit('an empty body writes nothing and answers the type as it is', () => ({})),
  edit('an array body is refused as not an object', () => [], 400),
  edit('an id, a timestamp and an unknown field are ignored', () => ({
    name: 'Renamed',
    id: 'chosen-id',
    createdAt: 1,
    surprise: true,
  })),
  edit('a numeric color is refused as mistyped', () => ({ color: 7 }), 400),

  // ── Edit: refusals and failures ──
  edit('an empty name', () => ({ name: '' }), 400),
  edit('a name of only spaces', () => ({ name: '   ' }), 400),
  edit('a null name', () => ({ name: null }), 400),
  edit('a numeric name', () => ({ name: 7 }), 400),
  edit('an object name', () => ({ name: {} }), 400),
  edit('an array name holding a name', () => ({ name: ['Renamed'] }), 400),
  edit('a refused name writes nothing, a color included', () => ({ name: '', color: '#0000ff' }), 400),
  edit('a missing target', () => ({ name: 'Renamed' }), 404, 'missing'),
  edit('a missing target wins over a name that would fail', () => ({ name: '' }), 404, 'missing'),
  edit('an object color is refused as mistyped', () => ({ color: {} }), 400),
  edit('a body that is an array wins over a missing target', () => [], 400, 'missing'),
  {
    name: 'edit: a missing body is a 400',
    method: 'put',
    path: f => `/api/item-types/${f.itemType}`,
    status: 400,
  },

  // ── Delete ──
  remove('a type no item names', 'itemType'),
  remove('a type an item names: the item is left with none', 'itemType', 204, 'item-typed'),
  remove('a missing type', 'missing', 404),
];
