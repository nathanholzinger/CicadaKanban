// Captures exact JSON plus database deltas for the characterization cases, against the fixture
// `compatibilityFixture.ts` builds: it records the database as the fixture left it, runs a case, and
// compares. Only generated IDs are relabeled; response arrays, positions and timestamps stay intact.

import { expect, vi } from 'vitest';
import type { Express } from 'express';
import { sqlite } from '../../src/db/index.js';
import type { CompatibilityCase, FixtureVariant } from './compatibilityCases.js';
import { seedCompatibilityFixture, WRITE_TIME } from './compatibilityFixture.js';
import { connect } from '../http.js';

type Row = Record<string, unknown>;
export type DatabaseState = Record<string, Row[]>;

/** Every table of the database as it is now, row by row, for a check that a refused request wrote nothing. */
export function databaseState(): DatabaseState {
  const tables = sqlite.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all() as {
    name: string;
  }[];
  return Object.fromEntries(
    tables
      .filter(({ name }) => !name.startsWith('_') && !name.startsWith('sqlite_'))
      .map(({ name }) => [
        name,
        sqlite.prepare(`SELECT * FROM "${name.replaceAll('"', '""')}" ORDER BY rowid`).all() as Row[],
      ]),
  );
}

function rowKey(row: Row): string {
  return typeof row.id === 'string' ? row.id : JSON.stringify(row);
}

function databaseChanges(before: DatabaseState, after: DatabaseState) {
  const changes: Record<string, unknown> = {};
  for (const table of new Set([...Object.keys(before), ...Object.keys(after)])) {
    const oldRows = new Map((before[table] ?? []).map(row => [rowKey(row), row]));
    const newRows = new Map((after[table] ?? []).map(row => [rowKey(row), row]));
    const added = [...newRows].filter(([key]) => !oldRows.has(key)).map(([, row]) => row);
    const removed = [...oldRows].filter(([key]) => !newRows.has(key)).map(([, row]) => row);
    const updated = [...newRows].flatMap(([key, row]) => {
      const old = oldRows.get(key);
      if (!old) return [];
      const fields = [...new Set([...Object.keys(old), ...Object.keys(row)])].filter(
        field => JSON.stringify(old[field]) !== JSON.stringify(row[field]),
      );
      return fields.length
        ? [
            {
              id: key,
              before: Object.fromEntries(fields.map(f => [f, old[f]])),
              after: Object.fromEntries(fields.map(f => [f, row[f]])),
            },
          ]
        : [];
    });
    if (added.length || removed.length || updated.length) changes[table] = { added, removed, updated };
  }
  return changes;
}

function labelGeneratedIds(state: DatabaseState, labels: Map<string, string>, stage: 'seed' | 'new'): void {
  for (const [table, rows] of Object.entries(state)) {
    let index = 0;
    for (const row of rows) {
      if (typeof row.id === 'string' && !labels.has(row.id)) labels.set(row.id, `<${table}:${stage}:${++index}>`);
    }
  }
}

function relabel(value: unknown, labels: Map<string, string>): unknown {
  if (typeof value === 'string') {
    let result = value;
    for (const [id, label] of labels) result = result.replaceAll(id, label);
    return result;
  }
  if (Array.isArray(value)) return value.map(entry => relabel(entry, labels));
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, relabel(entry, labels)]));
  }
  return value;
}

/** The fixture a case runs against: its ids, the label each id takes in a snapshot, and the database before the case. */
export async function createCompatibilityFixture(variant: FixtureVariant = 'ordinary') {
  const ids = await seedCompatibilityFixture(variant);
  const labels = new Map(Object.entries(ids).map(([name, id]) => [id, `<${name}>`]));
  const before = databaseState();
  labelGeneratedIds(before, labels, 'seed');
  vi.mocked(Date.now).mockReturnValue(WRITE_TIME);
  return { ids, labels, before };
}

export { scopeOf } from './scopeOf.js';

/** The snapshot capture plus the raw response text, which the snapshot omits. */
export async function runCompatibilityCase(
  targetApp: Express,
  example: CompatibilityCase,
  fixture: Awaited<ReturnType<typeof createCompatibilityFixture>>,
) {
  // The spy lives for this request only: `spyOn` on a method already spied returns that spy with its recorded
  // calls, so one left installed would report an earlier request's errors in this capture.
  const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const path = example.path(fixture.ids);
    const body = example.body?.(fixture.ids);
    let call = connect(targetApp)[example.method](path);
    if (example.rawBody !== undefined) call = call.set('Content-Type', 'application/json').send(example.rawBody);
    else if (body !== undefined) call = call.send(body);
    const response = await call;
    const after = databaseState();
    if (example.method === 'get' || response.status >= 400) expect(after).toEqual(fixture.before);
    // A route that threw logs the cause and answers 500; without this the failure reads "expected 500 to be 200".
    expect(
      response.status,
      `${example.method} ${path}: ${JSON.stringify(response.body)}; logged errors: ${JSON.stringify(errors.mock.calls.map(call => call.map(String)))}`,
    ).toBe(example.status);
    labelGeneratedIds(after, fixture.labels, 'new');
    const captured = relabel(
      {
        request: {
          method: example.method,
          path,
          ...(example.rawBody !== undefined ? { rawBody: example.rawBody } : { body }),
        },
        status: response.status,
        response: response.body,
        unhandledErrorLogged: errors.mock.calls.length > 0,
        changes: databaseChanges(fixture.before, after),
      },
      fixture.labels,
    );
    return { captured, text: response.text };
  } finally {
    errors.mockRestore();
  }
}

export async function captureCompatibilityCase(
  targetApp: Express,
  example: CompatibilityCase,
  fixture: Awaited<ReturnType<typeof createCompatibilityFixture>>,
) {
  return (await runCompatibilityCase(targetApp, example, fixture)).captured;
}
