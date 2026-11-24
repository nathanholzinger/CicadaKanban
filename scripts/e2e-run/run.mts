// The phases of a run, with Playwright behind two functions so the order, the worker counts
// and the stop after a red smoke can be tested without it. Smoke is the tests tagged
// `@smoke`, on 2 workers, and stops at its first failure. An area run is smoke, then the
// area's other tests: the second phase doesn't start if smoke fails, and `--only` skips smoke
// and runs the area's smoke-tagged tests with the rest. A run that would test nothing fails,
// so the area is listed first, and names that select no test that runs exit 2 before smoke.

import type { Request } from './args.mts';
import { grepFor, tagPattern } from './grep.mts';
import { runnableFiles, type ListedTest } from './listing.mts';
import { SMOKE_WORKERS, areaWorkers, phaseEnv } from './workers.mts';

const SMOKE_GREP = tagPattern('@smoke');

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

  // Without --only, the second phase is the area minus what smoke runs. The listing counts
  // what the run runs: both are built from the same arguments.
  const selection = [`--grep=${grep}`, ...(request.only ? [] : [`--grep-invert=${SMOKE_GREP}`])];
  const files = runnableFiles(deps.list(listingOf(['test', ...selection, ...request.passthrough])));
  if (files === 0) {
    // An area whose runnable tests are all smoke's has nothing beyond it, which isn't a failure.
    const smokeOnly =
      !request.only && runnableFiles(deps.list(listingOf(['test', `--grep=${grep}`, ...request.passthrough]))) > 0;
    if (!smokeOnly) {
      deps.log('the names and options select no test that runs: they match nothing, or only declared skips');
      return 2;
    }
    deps.log('the area has no test to run beyond smoke, so only smoke runs');
    return smokePhase(request.passthrough, deps);
  }

  if (!request.only) {
    const status = smokePhase(request.passthrough, deps);
    if (status !== 0) {
      deps.log('smoke failed, so the area did not start');
      return status;
    }
  }

  const env = phaseEnv(deps.env, areaWorkers(files));
  deps.log(`area: ${files} spec ${files === 1 ? 'file' : 'files'}, ${workersOf(env)}`);
  return deps.playwright(['test', ...selection, ...request.passthrough], env);
}

function smokePhase(passthrough: readonly string[], deps: Deps): number {
  const env = phaseEnv(deps.env, SMOKE_WORKERS);
  deps.log(`smoke: ${workersOf(env)}`);
  // The caller's own --max-failures comes after ours, so it wins.
  return deps.playwright(['test', `--grep=${SMOKE_GREP}`, '--max-failures=1', ...passthrough], env);
}

// `--pass-with-no-tests` only lets an empty answer come back as a listing, not as exit 1,
// which a broken spec file gives too. It changes no run's outcome: no run gets it.
function listingOf(phaseArgs: string[]): string[] {
  return [...phaseArgs, '--pass-with-no-tests', '--list', '--reporter=json'];
}

// The count the phase runs on, as phaseEnv left it: a count the caller set is the one logged.
function workersOf(env: NodeJS.ProcessEnv): string {
  return `${env.E2E_WORKERS} ${env.E2E_WORKERS === '1' ? 'worker' : 'workers'}`;
}
