// How many workers each phase of a run gets. Every worker starts its own server and client,
// so more workers aren't always faster: smoke's tests are few enough that two is as fast as
// three, and an area's count follows its spec files, the unit Playwright schedules by.

export const SMOKE_WORKERS = 2;
// The same ceiling as `DEFAULT_WORKERS` in `tests/helpers/slots.ts`, for the full suite: change the two together.
const AREA_MAX_WORKERS = 4;

/** 1 file → 1 worker, 2–4 → 2, 5–9 → 3, 10 or more → 4; 0 files have nothing to run. */
export function areaWorkers(specFiles: number): number {
  return specFiles <= 0 ? 0 : Math.min(AREA_MAX_WORKERS, Math.ceil(Math.sqrt(specFiles)));
}

/**
 * The environment a phase runs in. The count goes in `E2E_WORKERS`, never `--workers`: the
 * stacks are started from it. A count already set wins, for every phase.
 */
export function phaseEnv(env: NodeJS.ProcessEnv, workers: number): NodeJS.ProcessEnv {
  return env.E2E_WORKERS ? env : { ...env, E2E_WORKERS: String(workers) };
}
