// Characterizes the column create, edit, reorder and delete routes as they behaved before their checks
// moved to schemas (M3 Batch 3). Like `compatibilityCases.ts` it records exact outcomes, refusals
// included, without turning them into product rules: a name that starts with `OQn` is behavior that
// looks wrong, kept as it is until a later story rules on it, and changing its snapshot is that
// story's deliberate act. It is captured to what the batch changes: each success variant and refusal
// once, the input forms of the three references whose checks move (the create's board and range
// ends), the order pairs a parse change could flip, one case per status of the handlers that are
// only registered, and one probe of each open question's class per route. These cases carry no
// test-plan IDs, so none claims coverage of a case.
// Follow-ups Batch 4 changed the cases the type rule and the status rules reach, on purpose (wiki
// api-standards): a name's `OQn` or `CF7` tag went with the behavior it named, and the answer it
// characterizes now is the ruled one.

import type { CompatibilityCase, FixtureIds, FixtureName, FixtureVariant } from './compatibilityCases.js';

type Body = (ids: FixtureIds) => Record<string, unknown> | unknown[];

const create = (
  name: string,
  body: Body,
  status = 400,
  fixture: FixtureVariant = 'board-columns',
): CompatibilityCase => ({
  name: `create: ${name}`,
  method: 'post',
  path: () => '/api/columns',
  body,
  status,
  fixture,
});

const edit = (
  name: string,
  body: Body,
  status = 200,
  target: FixtureName | 'missing' = 'workColumn',
  fixture: FixtureVariant = 'board-columns',
): CompatibilityCase => ({
  name: `edit: ${name}`,
  method: 'put',
  path: ids => `/api/columns/${target === 'missing' ? 'missing' : ids[target]}`,
  body,
  status,
  fixture,
});

const reorder = (name: string, body: Body, status = 400): CompatibilityCase => ({
  name: `reorder: ${name}`,
  method: 'patch',
  path: () => '/api/columns/reorder',
  body,
  status,
  fixture: 'board-columns',
});

const remove = (name: string, target: FixtureName | 'missing', status = 204): CompatibilityCase => ({
  name: `delete: ${name}`,
  method: 'delete',
  path: ids => `/api/columns/${target === 'missing' ? 'missing' : ids[target]}`,
  status,
  fixture: 'board-columns',
});

// A request body the harness sends as it is, for a body Express parses differently.
const raw = (
  name: string,
  method: CompatibilityCase['method'],
  path: (ids: FixtureIds) => string,
  rawBody: string,
): CompatibilityCase => ({ name, method, path, rawBody, status: 400, fixture: 'board-columns' });

const entry = (id: unknown, position: unknown) => ({ id, position });

export const columnCases: CompatibilityCase[] = [
  // ── Create: what it stores ──
  create(
    'a range of one workphase, on a board with none, is the first column',
    f => ({
      boardId: f.emptyBoard,
      startWorkphaseId: f.todo,
      endWorkphaseId: f.todo,
    }),
    201,
  ),
  create(
    'a range over several workphases',
    f => ({
      boardId: f.emptyBoard,
      startWorkphaseId: f.todo,
      endWorkphaseId: f.active,
    }),
    201,
  ),
  create(
    'a column on a board with columns takes the next position',
    f => ({
      boardId: f.board,
      startWorkphaseId: f.done,
      endWorkphaseId: f.done,
    }),
    201,
  ),
  create(
    'an expanded column with a name',
    f => ({
      boardId: f.emptyBoard,
      startWorkphaseId: f.done,
      endWorkphaseId: f.done,
      displayMode: 'expanded',
      name: 'Finished',
    }),
    201,
  ),
  create(
    'any other display mode is merged',
    f => ({
      boardId: f.emptyBoard,
      startWorkphaseId: f.todo,
      endWorkphaseId: f.todo,
      displayMode: 'wide',
    }),
    201,
  ),
  create(
    'an empty name is stored as null',
    f => ({
      boardId: f.emptyBoard,
      startWorkphaseId: f.todo,
      endWorkphaseId: f.todo,
      name: '',
    }),
    201,
  ),
  create('a numeric name is refused as mistyped', f => ({
    boardId: f.emptyBoard,
    startWorkphaseId: f.todo,
    endWorkphaseId: f.todo,
    name: 7,
  })),
  create('a display mode that is a number is refused as mistyped', f => ({
    boardId: f.emptyBoard,
    startWorkphaseId: f.todo,
    endWorkphaseId: f.todo,
    displayMode: 7,
  })),
  create(
    'an id, a position, a timestamp and an unknown field are ignored',
    f => ({
      boardId: f.emptyBoard,
      startWorkphaseId: f.todo,
      endWorkphaseId: f.todo,
      id: 'chosen-id',
      position: 5,
      createdAt: 1,
      surprise: true,
    }),
    201,
  ),

  // ── Create: refusals, in the order they fire ──
  create('boardId missing', f => ({ startWorkphaseId: f.todo, endWorkphaseId: f.todo })),
  create('startWorkphaseId missing', f => ({ boardId: f.emptyBoard, endWorkphaseId: f.todo })),
  create('endWorkphaseId empty', f => ({ boardId: f.emptyBoard, startWorkphaseId: f.todo, endWorkphaseId: '' })),
  create('boardId a number', f => ({ boardId: 4, startWorkphaseId: f.todo, endWorkphaseId: f.todo })),
  create('boardId an object', f => ({ boardId: {}, startWorkphaseId: f.todo, endWorkphaseId: f.todo })),
  create('boardId an array holding an id', f => ({
    boardId: [f.emptyBoard],
    startWorkphaseId: f.todo,
    endWorkphaseId: f.todo,
  })),
  create('boardId true', f => ({ boardId: true, startWorkphaseId: f.todo, endWorkphaseId: f.todo })),
  create('startWorkphaseId a number', f => ({ boardId: f.emptyBoard, startWorkphaseId: 4, endWorkphaseId: f.todo })),
  create('startWorkphaseId an array holding an id', f => ({
    boardId: f.emptyBoard,
    startWorkphaseId: [f.todo],
    endWorkphaseId: f.todo,
  })),
  create('endWorkphaseId a number', f => ({ boardId: f.emptyBoard, startWorkphaseId: f.todo, endWorkphaseId: 4 })),
  create('endWorkphaseId an object', f => ({ boardId: f.emptyBoard, startWorkphaseId: f.todo, endWorkphaseId: {} })),
  create('the board shape wins over the start shape', () => ({ boardId: 4, startWorkphaseId: 4, endWorkphaseId: 4 })),
  create('the start shape wins over the end shape', f => ({
    boardId: f.emptyBoard,
    startWorkphaseId: 4,
    endWorkphaseId: 4,
  })),
  create('a shape wins over a board that names no row', f => ({
    boardId: 'missing',
    startWorkphaseId: 4,
    endWorkphaseId: f.todo,
  })),
  create('boardId names no row, a 400 as every body reference is', f => ({
    boardId: 'missing',
    startWorkphaseId: f.todo,
    endWorkphaseId: f.todo,
  })),
  create('a board that names no row wins over a range that would fail', f => ({
    boardId: 'missing',
    startWorkphaseId: f.foreignPhase,
    endWorkphaseId: f.todo,
  })),
  create('a board that names no row wins over a name that is mistyped', f => ({
    boardId: 'missing',
    startWorkphaseId: f.todo,
    endWorkphaseId: f.todo,
    name: 7,
  })),
  create('a workphase of another workflow', f => ({
    boardId: f.emptyBoard,
    startWorkphaseId: f.foreignPhase,
    endWorkphaseId: f.foreignPhase,
  })),
  create('a start after the end', f => ({ boardId: f.emptyBoard, startWorkphaseId: f.active, endWorkphaseId: f.todo })),
  create('a range that overlaps a named column', f => ({
    boardId: f.board,
    startWorkphaseId: f.active,
    endWorkphaseId: f.active,
  })),
  create('a range that overlaps an unnamed column', f => ({
    boardId: f.secondBoard,
    startWorkphaseId: f.todo,
    endWorkphaseId: f.todo,
  })),
  create(
    'a range may span the phase named Done, which is a workphase like the others',
    f => ({
      boardId: f.emptyBoard,
      startWorkphaseId: f.active,
      endWorkphaseId: f.done,
    }),
    201,
  ),
  create('an array body is refused as not an object', () => []),
  create('an object name is refused as mistyped', f => ({
    boardId: f.emptyBoard,
    startWorkphaseId: f.todo,
    endWorkphaseId: f.todo,
    name: {},
  })),
  {
    name: 'create: a missing body is a 400',
    method: 'post',
    path: () => '/api/columns',
    status: 400,
    fixture: 'board-columns',
  },
  raw('create: JSON null rejected by the body parser', 'post', () => '/api/columns', 'null'),

  // ── Edit: what it stores ──
  edit('a name alone', () => ({ name: 'Renamed' })),
  edit('a null name clears it', () => ({ name: null })),
  edit('OQ15: an empty name is kept as empty', () => ({ name: '' })),
  edit('a numeric name is refused as mistyped', () => ({ name: 7 }), 400),
  edit('a narrower range', f => ({ endWorkphaseId: f.todo })),
  edit('a null end is refused as mistyped', () => ({ endWorkphaseId: null }), 400),
  edit('a null start is refused as mistyped', () => ({ startWorkphaseId: null }), 400),
  edit('a display mode that is a number is refused as mistyped', () => ({ displayMode: 7 }), 400),
  edit('a display mode of merged', () => ({ displayMode: 'merged' })),
  edit('any other display mode keeps the mode', () => ({ displayMode: 'wide' })),
  edit('an empty body changes nothing', () => ({})),
  edit('an array body is refused as not an object', () => [], 400),
  edit('an id, a board, a position, a timestamp and an unknown field are ignored', f => ({
    name: 'Renamed',
    id: 'chosen-id',
    boardId: f.secondBoard,
    position: 5,
    createdAt: 1,
    surprise: true,
  })),

  // ── Edit: refusals and failures ──
  edit('a start in another workflow', f => ({ startWorkphaseId: f.foreignPhase }), 400),
  edit('a start after the end', f => ({ startWorkphaseId: f.active, endWorkphaseId: f.todo }), 400),
  edit('a range that overlaps a sibling', f => ({ endWorkphaseId: f.active }), 400, 'secondTodoColumn'),
  edit(
    'a range may span the phase named Done, which is a workphase like the others',
    f => ({ endWorkphaseId: f.done }),
    200,
  ),
  edit('a start that is a number is refused as mistyped', () => ({ startWorkphaseId: 4 }), 400),
  edit('a start that is an array holding an id is refused as mistyped', f => ({ startWorkphaseId: [f.todo] }), 400),
  edit("a start that names no workphase is the range check's", () => ({ startWorkphaseId: 'missing' }), 400),
  edit('a missing target', () => ({ name: 'Renamed' }), 404, 'missing'),
  edit('a missing target wins over a body that would fail', () => ({ startWorkphaseId: 4 }), 404, 'missing'),
  edit('an object name is refused as mistyped', () => ({ name: {} }), 400),
  edit('a body that is an array wins over a missing target', () => [], 400, 'missing'),
  {
    name: 'edit: a missing body is a 400',
    method: 'put',
    path: f => `/api/columns/${f.workColumn}`,
    status: 400,
    fixture: 'board-columns',
  },
  raw('edit: JSON null rejected by the body parser', 'put', f => `/api/columns/${f.workColumn}`, 'null'),

  // ── Reorder ──
  reorder(
    'two columns swap positions',
    f => ({
      columnOrders: [entry(f.secondTodoColumn, 3), entry(f.secondDoneColumn, 1)],
    }),
    200,
  ),
  reorder('an empty list is a successful no-op', () => ({ columnOrders: [] }), 200),
  reorder(
    'a column of another board is reordered too',
    f => ({
      columnOrders: [entry(f.workColumn, 9), entry(f.secondTodoColumn, 8)],
    }),
    200,
  ),
  reorder('columnOrders missing', () => ({})),
  reorder('columnOrders an object', f => ({ columnOrders: entry(f.workColumn, 1) })),
  reorder('an entry with a position that is a string', f => ({ columnOrders: [entry(f.workColumn, '1')] })),
  reorder('a malformed entry wins over an id that names no row', f => ({
    columnOrders: [entry('missing', 1), entry(f.workColumn, 'x')],
  })),
  reorder('one id names no row, a 400 as every body reference is', f => ({
    columnOrders: [entry(f.workColumn, 3), entry('missing', 1)],
  })),
  reorder('an array body is refused as not an object', () => []),
  {
    name: 'reorder: a missing body is a 400',
    method: 'patch',
    path: () => '/api/columns/reorder',
    status: 400,
    fixture: 'board-columns',
  },
  raw('reorder: JSON null rejected by the body parser', 'patch', () => '/api/columns/reorder', 'null'),

  // ── Delete ──
  remove('a column, leaving the board and the others', 'secondActiveColumn'),
  remove("a board's only column leaves it with none", 'workColumn'),
  remove('a missing column', 'missing', 404),
];
