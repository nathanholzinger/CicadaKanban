// Characterizes the label routes, and the item label assignment routes, as they behaved before they
// were registered in the contract (M4 Batch 2). Like `compatibilityCases.ts` it records exact
// outcomes, refusals included, without turning them into product rules: a name that starts with `OQn`
// is behavior that looks wrong, kept as it is until a later story rules on it, and a name that starts
// with `CF7` is a missing-reference outcome that story decides. It is captured to what the batch
// changes, which is no check: each success variant and refusal once, the order pairs a change could
// flip, and one probe of each open question's class per route. These cases carry no test-plan IDs, so
// none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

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

const remove = (
  name: string,
  target: Target,
  fixture: FixtureVariant = 'ordinary',
  status = 204,
): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/labels/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture,
});

const itemList = (
  name: string,
  item: Target,
  fixture: FixtureVariant = 'ordinary',
  status = 200,
): CompatibilityCase => ({
  name: `item list: ${name}`,
  method: 'get',
  path: ids => `/api/labels/item/${item === 'missing' ? 'missing' : ids[item]}`,
  status,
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
  status = 204,
): CompatibilityCase => ({
  name: `unassign: ${name}`,
  method: 'delete',
  path: ids =>
    `/api/labels/item/${item === 'missing' ? 'missing' : ids[item]}/${label === 'missing' ? 'missing' : ids[label]}`,
  status,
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
  create('a numeric name is refused as mistyped', () => ({ ...fixtureLabel, name: 7 })),
  create('a null color is refused as mistyped', () => ({ ...fixtureLabel, color: null })),

  // ── Create: refusals and failures ──
  create('an empty body names both fields', () => ({})),
  create('a color missing', () => ({ name: 'New label' })),
  create('OQ18: an empty name is as good as none', () => ({ ...fixtureLabel, name: '' })),
  create('an array body is refused as not an object', () => []),
  create('an object name is refused as mistyped', () => ({ ...fixtureLabel, name: {} })),
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/labels',
    status: 400,
  },

  // ── Delete ──
  remove('a label no item has', 'secondLabel', 'labels'),
  remove('a label an item has: its assignment goes with it', 'label', 'labels'),
  remove('an id that names no label is a 404', 'missing', 'ordinary', 404),

  // ── An item's labels ──
  itemList('an item with a label', 'movingItem', 'labels'),
  itemList('an item with none is an empty list', 'parentItem', 'labels'),
  itemList('an id that names no item is a 404', 'missing', 'ordinary', 404),

  // ── Assign: what it stores ──
  assign('a label', f => ({ labelId: f.secondLabel })),
  assign('a label the item already has is a success that writes nothing', f => ({ labelId: f.label })),
  assign('an unknown field is ignored', f => ({ labelId: f.secondLabel, surprise: true })),

  // ── Assign: refusals and failures ──
  assign('labelId missing', () => ({}), 400),
  assign('OQ18: an empty labelId is as good as none', () => ({ labelId: '' }), 400),
  assign('an array body is refused as not an object', () => [], 400),
  assign('a missing item', f => ({ labelId: f.label }), 404, 'missing'),
  assign('a missing label, in the body, is a 400', () => ({ labelId: 'missing' }), 400),
  assign('a missing item wins over a missing labelId', () => ({}), 404, 'missing'),
  assign('a missing item wins over a missing label', () => ({ labelId: 'missing' }), 404, 'missing'),
  assign('a missing item wins over a labelId that is mistyped', () => ({ labelId: 7 }), 404, 'missing'),
  assign('a body that is an array wins over a missing item', () => [], 400, 'missing'),
  assign('a labelId that is a number is refused as mistyped', () => ({ labelId: 7 }), 400),
  assign('a labelId that is an array holding a label is refused as mistyped', f => ({ labelId: [f.secondLabel] }), 400),
  assign('a labelId that is an object is refused as mistyped', () => ({ labelId: {} }), 400),
  {
    name: 'assign: a missing body is a 400',
    method: 'post',
    path: f => `/api/labels/item/${f.movingItem}`,
    status: 400,
    fixture: 'labels',
  },

  // ── Unassign ──
  unassign('a label the item has', 'movingItem', 'label'),
  unassign('a label the item lacks is as good as one it has', 'movingItem', 'secondLabel'),
  unassign('an item that names no row is a 404', 'missing', 'label', 'labels', 404),
  unassign('a label that names no row is a 404', 'movingItem', 'missing', 'labels', 404),
  unassign('ids that name no rows are a 404 for the item', 'missing', 'missing', 'labels', 404),
];
