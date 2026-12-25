import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { describe, it } from 'node:test';
import { parseArgs as parseWith } from './args.mts';
import { checkDocsHits } from './hits.mts';
import type { Stage } from './stages.mts';

const read = (name: string): Stage => ({ name, commands: [{ dir: '', command: name, hits: checkDocsHits }] });
const stages = [
  read('typecheck'),
  read('check:docs'),
  read('lint:root'),
  { name: 'test:unit', commands: [{ dir: '', command: 'vitest run', hits: null }] },
];
const parseArgs = (args: readonly string[]) => parseWith(args, stages);

describe('parseArgs', () => {
  it('reads no accepted failure from no argument', () => {
    assert.deepEqual(parseArgs([]), { accepts: [] });
  });

  it('reads each --accept, spaced or with "=", splitting at its first "="', () => {
    assert.deepEqual(parseArgs(['--accept', 'check:docs=tests/a.ts:67', '--accept=lint:root=b.ts x=y']), {
      accepts: [
        { stage: 'check:docs', text: 'tests/a.ts:67' },
        { stage: 'lint:root', text: 'b.ts x=y' },
      ],
    });
  });

  it('rejects an unknown argument, an entry with no "=", an unknown stage and empty text', () => {
    assert.match(errorOf(['--fix']), /unknown argument --fix/);
    assert.match(errorOf(['--accept']), /needs <stage>=<text>/);
    assert.match(errorOf(['--accept', 'tests/a.ts']), /needs <stage>=<text>/);
    assert.match(
      errorOf(['--accept', 'lint=tests/a.ts']),
      /unknown stage lint; the stages are typecheck, check:docs, lint:root, test:unit/,
    );
    assert.match(errorOf(['--accept', 'check:docs= ']), /needs the text of the hit/);
  });

  it('rejects an accepted failure of the unit tests, whose failures it reads no hit in', () => {
    assert.match(errorOf(['--accept', 'test:unit=items.test.ts']), /test:unit takes no accepted failure/);
  });
});

describe('main', () => {
  it('exits 2 on a usage error, before running any stage', () => {
    const main = path.join(import.meta.dirname, 'main.mts');
    const run = spawnSync(process.execPath, [main, '--accept', 'no-such-stage=x'], { encoding: 'utf8' });
    assert.equal(run.status, 2);
    assert.match(run.stderr, /check: unknown stage no-such-stage/);
    assert.equal(run.stdout, '');
  });
});

function errorOf(args: string[]): string {
  const parsed = parseArgs(args);
  assert.ok('error' in parsed, `expected an error for ${args.join(' ')}`);
  return parsed.error;
}
