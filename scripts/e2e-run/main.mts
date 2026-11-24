// `npm run test:e2e:smoke -- [playwright args]` and
// `npm run test:e2e:area -- <area or suite>… [--only] [playwright args]`: the two quick
// E2E runs. `run.mts` has the phases and their worker counts. Exits with the failing
// phase's status, or 2 on a usage error.

import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { parseArgs } from './args.mts';
import { parseListing } from './listing.mts';
import { run } from './run.mts';

const root = path.resolve(import.meta.dirname, '../..');
// Playwright's own entry, run with this process's node, so no shell is in between.
const playwrightCli = createRequire(import.meta.url).resolve('@playwright/test/cli');

const request = parseArgs(process.argv.slice(2));
if ('error' in request) {
  console.error(`e2e-run: ${request.error}`);
  process.exit(2);
}

const status = run(request, {
  env: process.env,
  playwright: (args, env) => {
    const result = spawnSync(process.execPath, [playwrightCli, ...args], { cwd: root, env, stdio: 'inherit' });
    if (result.error) throw result.error;
    return result.status ?? 1;
  },
  list: args => {
    // A run's own JSON report name or file would take the listing, so the listing prints to
    // stdout. Playwright reads the file's variable first.
    const env = { ...process.env };
    delete env.PLAYWRIGHT_JSON_OUTPUT_NAME;
    delete env.PLAYWRIGHT_JSON_OUTPUT_FILE;
    const result = spawnSync(process.execPath, [playwrightCli, ...args], {
      cwd: root,
      env,
      encoding: 'utf8',
      maxBuffer: 256 * 1024 * 1024,
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw new Error(`playwright --list failed:\n${result.stderr}${result.stdout}`);
    return parseListing(result.stdout);
  },
  log: message => console.log(`e2e-run: ${message}`),
});
process.exit(status);
