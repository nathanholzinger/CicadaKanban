// The phases of a run, with Playwright behind two functions so the order, the worker counts
// and the stop after a red smoke can be tested without it. Smoke is the tests tagged
// `@smoke`, on 2 workers, and stops at its first failure. An area run is smoke, then the
// area's other tests: the second phase doesn't start if smoke fails, and `--only` skips smoke
// and runs the area's smoke-tagged tests with the rest.

import type { Request } from './args.mts';
import { grepFor } from './grep.mts';
import { runnableFiles, type ListedTest } from './listing.mts';
import { SMOKE_WORKERS, areaWorkers, phaseEnv } from './workers.mts';

const SMOKE_GREP = '@smoke';

export interface Deps {
  env: NodeJS.ProcessEnv;
  /** Runs `playwright <args>` to its end, its output going to the terminal; its exit status. */
  playwright: (args: string[], env: NodeJS.ProcessEnv) => number;
  /** The tests of `playwright test --list <args>`. */
  list: (args: string[]) => ListedTest[];
  log: (message: string) => void;
}

/** The exit status of the run. */
export function run(request: Request, deps: Deps): number {
  if (request.mode === 'smoke') return smokePhase(request.passthrough, deps);

  const grep = grepFor(request.selectors);
  if (grep === null) {
    deps.log('nothing selects a test: the names have no case IDs or tags to match');
    return 2;
  }
  if (!request.only) {
    const status = smokePhase(request.passthrough, deps);
    if (status !== 0) {
      deps.log('smoke failed, so the area did not start');
      return status;
    }
  }

  // Without --only, the second phase is the area minus what smoke just ran.
  const selection = [`--grep=${grep}`, ...(request.only ? [] : [`--grep-invert=${SMOKE_GREP}`])];
  const files = runnableFiles(deps.list(['test', ...request.passthrough, ...selection, '--list', '--reporter=json']));
  if (files === 0) {
    deps.log(request.only ? 'the area has no test to run' : 'the area has no test to run beyond smoke');
    return 0;
  }
  const workers = areaWorkers(files);
  deps.log(`area: ${files} spec ${files === 1 ? 'file' : 'files'}, ${workers} ${workers === 1 ? 'worker' : 'workers'}`);
  return deps.playwright(['test', ...selection, ...request.passthrough], phaseEnv(deps.env, workers));
}

function smokePhase(passthrough: readonly string[], deps: Deps): number {
  deps.log(`smoke: ${SMOKE_WORKERS} workers`);
  // The caller's own --max-failures comes after ours, so it wins.
  return deps.playwright(
    ['test', `--grep=${SMOKE_GREP}`, '--max-failures=1', ...passthrough],
    phaseEnv(deps.env, SMOKE_WORKERS),
  );
}
