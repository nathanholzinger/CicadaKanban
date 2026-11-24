// `npm run check:e2e-areas`: that `areas.mts` matches the test-plan catalog, and that every
// Playwright test is reached by an area (`reachability.mts`). Prints one line per finding,
// and exits 1 if there are any, or 1 if an input can't be read.

import { readdirSync } from 'node:fs';
import path from 'node:path';
import { areaTableFindings, reachabilityFindings } from './reachability.mts';
import { readCatalog, readTests } from '../report-catalog/sources.mts';
import { TEST_PLANS_DIR } from '../check-docs/files.mts';

const root = path.resolve(import.meta.dirname, '../..');
// Playwright's testDir is tests/. The other test roots belong to Vitest.
const PLAYWRIGHT_DIR = 'tests/';

let findings: string[];
let tests: number;
try {
  const folders = readdirSync(path.join(root, TEST_PLANS_DIR), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => entry.name);
  const catalog = readCatalog(root);
  const files = readTests(root).filter(file => file.path.startsWith(PLAYWRIGHT_DIR));
  tests = files.reduce((sum, file) => sum + file.declarations.filter(declaration => !declaration.group).length, 0);
  findings = [
    ...areaTableFindings(
      folders,
      catalog.cases.map(({ id, suite }) => ({ folder: path.posix.basename(path.posix.dirname(suite)), id })),
    ),
    ...reachabilityFindings(files),
  ];
} catch (error) {
  console.error(`check-e2e-areas: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

for (const finding of findings) console.log(finding);
console.log(
  `check-e2e-areas: ${tests} tests checked, ${findings.length} ${findings.length === 1 ? 'finding' : 'findings'}`,
);
process.exitCode = findings.length > 0 ? 1 : 0;
