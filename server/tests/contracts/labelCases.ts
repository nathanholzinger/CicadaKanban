// Characterizes the label routes, and the item label assignment routes, as they behaved before they
// were registered in the contract (M4 Batch 2). Like `compatibilityCases.ts` it records exact
// outcomes, refusals included, without turning them into product rules: a name that starts with `OQn`
// is behavior that looks wrong, kept as it is until a later story rules on it, and a name that starts
// with `CF7` is a missing-reference outcome that story decides. It is captured to what the batch
// changes, which is no check: each success variant and refusal once, the order pairs a change could
// flip, and one probe of each open question's class per route. These cases carry no test-plan IDs, so
// none claims coverage of a case.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];
type Target = FixtureName | 'missing';

const fixtureLabel = { name: 'New label', color: '#112233' };

const create = (name: string, body: Body, status = 400): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/labels',
  body,
  status,
});

const remove = (name: string, target: Target, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/labels/${target === 'missing' ? 'missing' : ids[target]}`,
  status: 204,
  fixture,
});

const itemList = (name: string, item: Target, fixture: FixtureVariant = 'ordinary'): CompatibilityCase => ({
  name: `item list: ${name}`,
  method: 'get',
  path: ids => `/api/labels/item/${item === 'missing' ? 'missing' : ids[item]}`,
  status: 200,
  fixture,
});

const assign = (
  name: string,
  body: Body,
  status = 201,
  item: Target = 'movingItem',
  fixture: FixtureVariant = 'labels',
): CompatibilityCase => ({
  name: `assign: ${name}`,
  method: 'post',
  path: ids => `/api/labels/item/${item === 'missing' ? 'missing' : ids[item]}`,
  body,
  status,
  fixture,
});

const unassign = (
  name: string,
  item: Target,
  label: Target,
  fixture: FixtureVariant = 'labels',
): CompatibilityCase => ({
  name: `unassign: ${name}`,
  method: 'delete',
  path: ids =>
    `/api/labels/item/${item === 'missing' ? 'missing' : ids[item]}/${label === 'missing' ? 'missing' : ids[label]}`,
  status: 204,
  fixture,
});

export const labelCases: CompatibilityCase[] = [
  // ── List ──
  { name: 'list: no labels is an empty list', method: 'get', path: () => '/api/labels', status: 200 },
  { name: 'list: every label', method: 'get', path: () => '/api/labels', status: 200, fixture: 'labels' },

  // ── Create: what it stores ──
  create('a name and a color', () => fixtureLabel, 201),
  create(
    'an id, a timestamp and an unknown field are ignored',
    () => ({
      ...fixtureLabel,
      id: 'chosen-id',
      createdAt: 1,
      surprise: true,
    }),
    201,
  ),
  create('OQ12: a numeric name is stored as text', () => ({ ...fixtureLabel, name: 7 }), 201),

  // ── Create: refusals and failures ──
  create('an empty body names both fields', () => ({})),
  create('a color missing', () => ({ name: 'New label' })),
  create('OQ18: an empty name is as good as none', () => ({ ...fixtureLabel, name: '' })),
  create('OQ16: an array body names neither', () => []),
  create('OQ6: an object name reaches the database binding', () => ({ ...fixtureLabel, name: {} }), 500),
  {
    name: 'create: missing body reaches the global error handler',
    method: 'post',
    path: () => '/api/labels',
    status: 500,
  },

  // ── Delete ──
  remove('a label no item has', 'secondLabel', 'labels'),
  remove('a label an item has: its assignment goes with it', 'label', 'labels'),
  remove('an id that names no label is as good as one that does', 'missing'),

  // ── An item's labels ──
  itemList('an item with a label', 'movingItem', 'labels'),
  itemList('an item with none is an empty list', 'parentItem', 'labels'),
  itemList('an id that names no item is an empty list', 'missing'),

  // ── Assign: what it stores ──
  assign('a label', f => ({ labelId: f.secondLabel })),
  assign('a label the item already has is a success that writes nothing', f => ({ labelId: f.label })),
  assign('an unknown field is ignored', f => ({ labelId: f.secondLabel, surprise: true })),

  // ── Assign: refusals and failures ──
  assign('labelId missing', () => ({}), 400),
  assign('OQ18: an empty labelId is as good as none', () => ({ labelId: '' }), 400),
  assign('OQ16: an array body has no labelId', () => [], 400),
  assign('a missing item', f => ({ labelId: f.label }), 404, 'missing'),
  assign('a missing label', () => ({ labelId: 'missing' }), 404),
  assign('a missing labelId wins over a missing item', () => ({}), 400, 'missing'),
  assign('a missing item wins over a missing label', () => ({ labelId: 'missing' }), 404, 'missing'),
  assign('a labelId that is a number names no label', () => ({ labelId: 7 }), 404),
  assign('a labelId that is an array holding a label', f => ({ labelId: [f.secondLabel] })),
  assign('OQ6: a labelId that is an object reaches the database binding', () => ({ labelId: {} }), 500),
  {
    name: 'assign: missing body reaches the global error handler',
    method: 'post',
    path: f => `/api/labels/item/${f.movingItem}`,
    status: 500,
    fixture: 'labels',
  },

  // ── Unassign ──
  unassign('a label the item has', 'movingItem', 'label'),
  unassign('a label the item lacks is as good as one it has', 'movingItem', 'secondLabel'),
  unassign('ids that name no rows are as good as ones that do', 'missing', 'missing'),
];
