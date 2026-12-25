import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { Accept } from './args.mts';
import { checkDocsHits } from './hits.mts';
import type { Stage } from './stages.mts';
import { judgeStage, report, type StageResult } from './verdict.mts';

const hitA = 'tests/a.ts:67:12 symbol-ref names x';
const hitB = 'tests/b.ts:3:1 case-id names y';
// check-docs' output, as it prints it: its hits, then the total.
const docsOutput = (...hits: string[]) =>
  [...hits, `check-docs: 9 files checked, ${hits.length} ${hits.length === 1 ? 'hit' : 'hits'}`].join('\n');
const docsCommand = { dir: '', command: 'node scripts/check-docs/main.mts', hits: checkDocsHits };
const docs: Stage = { name: 'check:docs', commands: [docsCommand] };
const twoCommands: Stage = { name: 'typecheck', commands: [docsCommand, { ...docsCommand, dir: 'server/' }] };
const units: Stage = { name: 'test:unit', commands: [{ dir: 'server/', command: 'vitest run', hits: null }] };
const acceptA: Accept = { stage: 'check:docs', text: 'tests/a.ts' };

describe('judgeStage', () => {
  it('passes a command that exits 0, whatever it prints', () => {
    const result = judgeStage(docs, [{ status: 0, output: docsOutput(hitA) }], [], '');
    assert.equal(result.outcome, 'pass');
    assert.deepEqual(result.unaccepted, []);
  });

  it('fails every hit with no accepted failure', () => {
    const result = judgeStage(docs, [{ status: 1, output: docsOutput(hitA, hitB) }], [], '');
    assert.equal(result.outcome, 'fail');
    assert.deepEqual(result.unaccepted, [hitA, hitB]);
  });

  it('accepts each hit whose line holds an accepted failure of its stage, and fails the rest', () => {
    const run = [{ status: 1, output: docsOutput(hitA, hitB, `${hitA} again`) }];
    const partly = judgeStage(docs, run, [acceptA], '');
    assert.equal(partly.outcome, 'fail');
    assert.deepEqual(partly.accepted, [
      { hit: hitA, by: acceptA },
      { hit: `${hitA} again`, by: acceptA },
    ]);
    assert.deepEqual(partly.unaccepted, [hitB]);

    const acceptB: Accept = { stage: 'check:docs', text: 'tests/b.ts:3' };
    assert.equal(judgeStage(docs, run, [acceptA, acceptB], '').outcome, 'accepted');
  });

  it('accepts no hit by another stage’s accepted failure', () => {
    const result = judgeStage(
      docs,
      [{ status: 1, output: docsOutput(hitA) }],
      [{ ...acceptA, stage: 'lint:root' }],
      '',
    );
    assert.equal(result.outcome, 'fail');
  });

  it('fails a failed command whose output its reader cannot read, even beside an accepted hit', () => {
    const result = judgeStage(
      twoCommands,
      [
        { status: 1, output: docsOutput(hitA) },
        { status: 1, output: `${hitA}\nError: something broke` },
      ],
      [{ stage: 'typecheck', text: 'tests/a.ts' }],
      '',
    );
    assert.equal(result.outcome, 'fail');
    assert.deepEqual(result.unread, ['server/ node scripts/check-docs/main.mts (exit 1)']);
    assert.equal(result.accepted.length, 1);
  });

  it('fails a failed command with no reader', () => {
    const result = judgeStage(units, [{ status: 1, output: hitA }], [], '');
    assert.equal(result.outcome, 'fail');
    assert.deepEqual(result.unread, ['server/ vitest run (exit 1)']);
  });

  it('reads the hits with the output’s colors stripped', () => {
    const result = judgeStage(docs, [{ status: 1, output: `\x1b[33m${docsOutput(hitA)}\x1b[39m` }], [acceptA], '');
    assert.equal(result.outcome, 'accepted');
  });
});

describe('report', () => {
  const pass: StageResult = { stage: 'typecheck', outcome: 'pass', accepted: [], unaccepted: [], unread: [] };
  const accepted: StageResult = {
    stage: 'check:docs',
    outcome: 'accepted',
    accepted: [{ hit: hitA, by: acceptA }],
    unaccepted: [],
    unread: [],
  };

  it('passes, and exits 0, when no stage fails', () => {
    const { lines, status } = report([pass], []);
    assert.equal(status, 0);
    assert.equal(lines.at(-1), 'check: passed');
  });

  it('lists every stage, the failures not accepted, those accepted and the accepted failures that matched none', () => {
    const failed: StageResult = {
      stage: 'lint:root',
      outcome: 'fail',
      accepted: [],
      unaccepted: [hitB],
      unread: ['eslint . (exit 2)'],
    };
    const stale: Accept = { stage: 'format:check', text: 'tests/c.ts' };
    const { lines, status } = report([pass, accepted, failed], [acceptA, stale]);
    assert.equal(status, 1);
    assert.deepEqual(lines, [
      '',
      'check: the stages',
      '  typecheck   pass',
      '  check:docs  accepted: 1 hit, each accepted',
      '  lint:root   FAIL: 1 hit not accepted, 1 command failed with no hit read',
      'check: failures not accepted',
      `  lint:root  ${hitB}`,
      '  lint:root  eslint . (exit 2) failed, and its output above reads as no hit',
      'check: failures accepted',
      `  check:docs  ${hitA}  (by "tests/a.ts")`,
      'check: accepted failures that matched no hit',
      '  format:check=tests/c.ts',
      'check: failed: 1 of 3 stages has a failure not accepted',
    ]);
  });

  it('passes with its accepted hits counted when every failure is accepted', () => {
    const { lines, status } = report([pass, accepted], [acceptA]);
    assert.equal(status, 0);
    assert.equal(lines.at(-1), 'check: passed, with 1 accepted hit');
  });

  it('lists no accept as matching no hit when another accept of its stage took the hit first', () => {
    const narrower: Accept = { stage: 'check:docs', text: 'tests/a.ts:67' };
    const accepts = [acceptA, narrower, { ...acceptA }];
    const judged = judgeStage(docs, [{ status: 1, output: docsOutput(hitA) }], accepts, '');
    assert.deepEqual(judged.accepted, [{ hit: hitA, by: acceptA }]);

    const { lines, status } = report([judged], accepts);
    assert.equal(status, 0);
    assert.ok(!lines.includes('check: accepted failures that matched no hit'), lines.join('\n'));
  });
});
