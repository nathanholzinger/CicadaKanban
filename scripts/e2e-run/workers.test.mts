import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { areaWorkers, phaseEnv } from './workers.mts';

describe('areaWorkers', () => {
  it('gives min(4, ceil(sqrt(spec files))): 1 → 1, 2–4 → 2, 5–9 → 3, 10 or more → 4', () => {
    const table: [number, number][] = [
      [1, 1],
      [2, 2],
      [4, 2],
      [5, 3],
      [9, 3],
      [10, 4],
      [17, 4],
      [28, 4],
      [400, 4],
    ];
    for (const [files, workers] of table) assert.equal(areaWorkers(files), workers, `${files} files`);
  });

  it('gives no workers to 0 files, which have nothing to run', () => {
    assert.equal(areaWorkers(0), 0);
  });
});

describe('phaseEnv', () => {
  it('sets E2E_WORKERS for the phase and leaves the rest of the environment alone', () => {
    assert.deepEqual(phaseEnv({ PATH: 'p' }, 3), { PATH: 'p', E2E_WORKERS: '3' });
  });

  it('leaves an E2E_WORKERS already set alone, whatever the phase would have chosen', () => {
    const env = { E2E_WORKERS: '1' };
    assert.equal(phaseEnv(env, 4), env);
  });

  it('takes an empty E2E_WORKERS as unset, as the runner does', () => {
    assert.equal(phaseEnv({ E2E_WORKERS: '' }, 2).E2E_WORKERS, '2');
  });
});
