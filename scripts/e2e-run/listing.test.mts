import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseListing, runnableFiles } from './listing.mts';

const spec = (file: string, ...statuses: string[]) => ({
  file,
  tests: statuses.map(expectedStatus => ({ expectedStatus })),
});

describe('parseListing', () => {
  it('reads each test’s file and whether it is a skip, through nested suites', () => {
    const report = {
      suites: [
        { specs: [spec('ui/a.spec.ts', 'passed', 'skipped')], suites: [{ specs: [spec('ui/b.spec.ts', 'passed')] }] },
      ],
    };
    assert.deepEqual(parseListing(`\n${JSON.stringify(report)}`), [
      { file: 'ui/a.spec.ts', skipped: false },
      { file: 'ui/a.spec.ts', skipped: true },
      { file: 'ui/b.spec.ts', skipped: false },
    ]);
  });

  it('reads past anything printed before the JSON, and refuses output with none', () => {
    assert.deepEqual(parseListing('a note\n{"suites":[]}'), []);
    assert.throws(() => parseListing('no tests found'), /no JSON/);
  });
});

describe('runnableFiles', () => {
  it('counts the files with a test that will run, each once', () => {
    assert.equal(
      runnableFiles([
        { file: 'a', skipped: false },
        { file: 'a', skipped: false },
        { file: 'b', skipped: true },
        { file: 'c', skipped: false },
      ]),
      2,
    );
  });
});
