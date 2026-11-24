// Reads what `playwright test --list --reporter=json` prints: each test's spec file, and
// whether it is a declared skip. A skip is listed but never runs, so it isn't counted.

export interface ListedTest {
  file: string;
  skipped: boolean;
}

interface ListedSuite {
  specs?: { file: string; tests: { expectedStatus: string }[] }[];
  suites?: ListedSuite[];
}

export function parseListing(output: string): ListedTest[] {
  const start = output.indexOf('{');
  if (start < 0) throw new Error('the Playwright listing has no JSON in it');
  const report = JSON.parse(output.slice(start)) as ListedSuite;
  const tests: ListedTest[] = [];
  const walk = (suite: ListedSuite): void => {
    for (const spec of suite.specs ?? []) {
      for (const test of spec.tests) tests.push({ file: spec.file, skipped: test.expectedStatus === 'skipped' });
    }
    suite.suites?.forEach(walk);
  };
  walk(report);
  return tests;
}

/** How many spec files hold at least one test that will run. */
export function runnableFiles(tests: readonly ListedTest[]): number {
  return new Set(tests.filter(test => !test.skipped).map(test => test.file)).size;
}
