import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { resolveName } from './areas.mts';
import type { Request } from './args.mts';
import { tagPattern } from './grep.mts';
import type { ListedTest } from './listing.mts';
import { run, type Deps } from './run.mts';

const SMOKE = `--grep=${tagPattern('@smoke')}`;
const NOT_SMOKE = `--grep-invert=${tagPattern('@smoke')}`;

const areaRequest = (names: string[], only = false, passthrough: string[] = []): Request => ({
  mode: 'area',
  selectors: names.map(name => resolveName(name)!),
  only,
  passthrough,
});

const tests = (files: number, perFile = 2): ListedTest[] =>
  Array.from({ length: files }, (_, i) =>
    Array.from({ length: perFile }, () => ({ file: `ui/f${i}.spec.ts`, skipped: false })),
  ).flat();

interface Call {
  args: string[];
  workers: string | undefined;
}

// Smoke answers `smokeStatus`, the area phase `areaStatus`. The listing the area phase runs
// (smoke inverted) returns `listed`; the one without the invert returns `listedAll`, which is
// `listed` unless given.
function harness(options: {
  smokeStatus?: number;
  areaStatus?: number;
  listed?: ListedTest[];
  listedAll?: ListedTest[];
  env?: NodeJS.ProcessEnv;
}) {
  const calls: Call[] = [];
  const listings: string[][] = [];
  const logs: string[] = [];
  const deps: Deps = {
    env: options.env ?? {},
    playwright: (args, env) => {
      calls.push({ args, workers: env.E2E_WORKERS });
      return args.includes(SMOKE) ? (options.smokeStatus ?? 0) : (options.areaStatus ?? 0);
    },
    list: args => {
      listings.push(args);
      const listed = options.listed ?? tests(1);
      return args.includes(NOT_SMOKE) ? listed : (options.listedAll ?? listed);
    },
    log: message => logs.push(message),
  };
  return { deps, calls, listings, logs };
}

describe('run: smoke', () => {
  it('runs the @smoke tests alone, on 2 workers, stopping at the first failure', () => {
    const { deps, calls, listings } = harness({});
    assert.equal(run({ mode: 'smoke', passthrough: ['--headed'] }, deps), 0);
    assert.deepEqual(calls, [{ args: ['test', SMOKE, '--max-failures=1', '--headed'], workers: '2' }]);
    assert.deepEqual(listings, []);
  });

  it('returns the status Playwright did', () => {
    assert.equal(run({ mode: 'smoke', passthrough: [] }, harness({ smokeStatus: 1 }).deps), 1);
  });
});

describe('run: area', () => {
  it('runs smoke on 2 workers, then the area minus smoke on the count its spec files give', () => {
    const { deps, calls, listings } = harness({ listed: tests(10) });
    assert.equal(run(areaRequest(['TREE']), deps), 0);
    assert.equal(calls.length, 2);
    assert.deepEqual([calls[0].args[1], calls[0].workers], [SMOKE, '2']);
    assert.equal(calls[1].workers, '4');
    assert.ok(calls[1].args.includes(NOT_SMOKE));
    assert.ok(calls[1].args.some(arg => arg.startsWith('--grep=') && arg.includes('TREE-')));
    // The count is taken over the grep the second phase runs.
    assert.deepEqual(
      listings[0].filter(arg => arg.startsWith('--grep')),
      calls[1].args.filter(arg => arg.startsWith('--grep')),
    );
  });

  it('counts the worker table’s steps from the listing: 1 file → 1, 3 → 2, 6 → 3, 12 → 4', () => {
    const counts = [1, 3, 6, 12].map(files => {
      const { deps, calls } = harness({ listed: tests(files) });
      run(areaRequest(['DRAG-7']), deps);
      return calls[1].workers;
    });
    assert.deepEqual(counts, ['1', '2', '3', '4']);
  });

  it('counts only files with a test that will run, not a declared skip', () => {
    const listed = [...tests(2), { file: 'ui/skipped-only.spec.ts', skipped: true }];
    const { deps, calls } = harness({ listed });
    run(areaRequest(['DRAG-7']), deps);
    assert.equal(calls[1].workers, '2');
  });

  it('lists the area before smoke, and does not start the area when smoke fails', () => {
    const { deps, calls, listings, logs } = harness({ smokeStatus: 1 });
    assert.equal(run(areaRequest(['TREE']), deps), 1);
    assert.equal(listings.length, 1);
    assert.equal(calls.length, 1);
    assert.match(logs.at(-1)!, /smoke failed/);
  });

  it('returns the area phase’s status when smoke passes', () => {
    assert.equal(run(areaRequest(['TREE']), harness({ areaStatus: 1 }).deps), 1);
  });

  it('leaves an E2E_WORKERS already set to win over both phases', () => {
    const { deps, calls } = harness({ env: { E2E_WORKERS: '3' }, listed: tests(12) });
    run(areaRequest(['TREE']), deps);
    assert.deepEqual(
      calls.map(call => call.workers),
      ['3', '3'],
    );
  });

  it('exits 2 before smoke when the names match only declared skips', () => {
    const skipped = [{ file: 'ui/a.spec.ts', skipped: true }];
    const { deps, calls, logs } = harness({ listed: skipped, listedAll: skipped });
    assert.equal(run(areaRequest(['TREE']), deps), 2);
    assert.deepEqual(calls, []);
    assert.match(logs.at(-1)!, /select no test that runs/);
  });

  it('exits 2 before smoke when the names match no test, with or without --only', () => {
    for (const only of [false, true]) {
      const { deps, calls, listings, logs } = harness({ listed: [], listedAll: [] });
      assert.equal(run(areaRequest(['DRAG-77'], only), deps), 2);
      assert.deepEqual(calls, []);
      assert.equal(listings.length, only ? 1 : 2);
      assert.match(logs.at(-1)!, /select no test that runs/);
    }
  });

  it('runs smoke alone, with a note, for an area whose runnable tests are all smoke’s', () => {
    const { deps, calls, listings, logs } = harness({ listed: [], listedAll: tests(1) });
    assert.equal(run(areaRequest(['TREE-4']), deps), 0);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].args[1], SMOKE);
    // The second listing is the area's grep without the invert.
    assert.ok(!listings[1].includes(NOT_SMOKE));
    assert.match(logs.join('\n'), /no test to run beyond smoke/);
  });

  it('returns smoke’s status for an area whose tests are all smoke’s', () => {
    const { deps } = harness({ listed: [], listedAll: tests(1), smokeStatus: 1 });
    assert.equal(run(areaRequest(['TREE-4']), deps), 1);
  });

  it('logs the count a caller’s E2E_WORKERS gave, for both phases', () => {
    const { deps, logs } = harness({ env: { E2E_WORKERS: '1' }, listed: tests(12) });
    run(areaRequest(['TREE']), deps);
    assert.deepEqual(
      logs.filter(line => /workers?$/.test(line)),
      ['smoke: 1 worker', 'area: 12 spec files, 1 worker'],
    );
  });

  it('logs the count each phase gets when none is set', () => {
    const { deps, logs } = harness({ listed: tests(12) });
    run(areaRequest(['TREE']), deps);
    assert.deepEqual(logs, ['smoke: 2 workers', 'area: 12 spec files, 4 workers']);
  });

  it('with --only, runs the area’s smoke-tagged tests too and starts no smoke phase', () => {
    const { deps, calls } = harness({ listed: tests(5) });
    assert.equal(run(areaRequest(['TREE'], true), deps), 0);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].workers, '3');
    assert.ok(!calls[0].args.includes(NOT_SMOKE));
  });

  it('hands the other arguments to both phases and to the listing', () => {
    const { deps, calls, listings } = harness({});
    run(areaRequest(['TREE'], false, ['--project', 'chromium']), deps);
    for (const args of [calls[0].args, calls[1].args, listings[0]]) {
      assert.deepEqual(args.slice(args.indexOf('--project'), args.indexOf('--project') + 2), ['--project', 'chromium']);
    }
  });

  it('asks for a listing that prints JSON, after the caller’s own arguments', () => {
    const { deps, listings } = harness({});
    run(areaRequest(['TREE'], false, ['--reporter=line']), deps);
    assert.deepEqual(listings[0].slice(-2), ['--list', '--reporter=json']);
  });

  it('lists with the arguments the area phase runs with, and no run gets --pass-with-no-tests', () => {
    const { deps, calls, listings } = harness({ listed: tests(3) });
    run(areaRequest(['TREE'], false, ['--project', 'chromium']), deps);
    assert.deepEqual(listings[0], [...calls[1].args, '--pass-with-no-tests', '--list', '--reporter=json']);
    for (const call of calls) assert.ok(!call.args.includes('--pass-with-no-tests'));
  });

  it('refuses names that select nothing to match', () => {
    const { deps, calls, logs } = harness({});
    assert.equal(run({ mode: 'area', selectors: [], only: false, passthrough: [] }, deps), 2);
    assert.deepEqual(calls, []);
    assert.equal(logs.length, 1);
  });
});
