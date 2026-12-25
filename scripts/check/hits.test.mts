import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { checkDocsHits, e2eAreasHits, eslintHits, prettierHits, tscHits } from './hits.mts';

const root = 'C:\\repo';

describe('tscHits', () => {
  it('reads each error from the repo root, with no continuation line, and an error with no file', () => {
    const output = [
      "src/a.ts(3,7): error TS2322: Type 'number' is not assignable to type 'string'.",
      "  Type 'x' is missing the following properties",
      '..\\tools\\b.ts(10,1): error TS2304: Cannot find name y.',
      'error TS5083: Cannot read file tsconfig.base.json.',
    ].join('\r\n');
    assert.deepEqual(tscHits('server/')(output, root), [
      "server/src/a.ts:3:7 TS2322 Type 'number' is not assignable to type 'string'.",
      'tools/b.ts:10:1 TS2304 Cannot find name y.',
      'TS5083 Cannot read file tsconfig.base.json.',
    ]);
  });

  it('reads nothing from output with a line it does not know', () => {
    assert.equal(tscHits('')('src/a.ts(3,7): error TS2322: x\nTypeError: crashed', root), null);
  });
});

describe('eslintHits', () => {
  const output = [
    '',
    'C:\\repo\\tests\\foo.ts',
    "  3:7  error    'x' is assigned a value but never used  @typescript-eslint/no-unused-vars",
    '  5:1  warning  Unexpected console statement            no-console',
    '',
    'C:\\repo\\scripts\\b.mts',
    "  1:1  error  Parsing error: ';' expected",
    '',
    '✖ 3 problems (2 errors, 1 warning)',
    '  0 errors and 1 warning potentially fixable with the `--fix` option.',
  ];

  it('reads each error under its file, from the repo root, and no warning or summary', () => {
    assert.deepEqual(eslintHits(output.join('\n'), root), [
      "tests/foo.ts:3:7 @typescript-eslint/no-unused-vars 'x' is assigned a value but never used",
      "scripts/b.mts:1:1 Parsing error: ';' expected",
    ]);
  });

  it('reads nothing from output with no count of errors, or with a line it does not know', () => {
    assert.equal(eslintHits(output.slice(0, -2).join('\n'), root), null);
    assert.equal(eslintHits(['Oops! Something went wrong! :(', ...output].join('\n'), root), null);
  });
});

describe('prettierHits', () => {
  it('reads each file it would reformat, each it cannot read once, and each pattern that matched no file, with no summary', () => {
    const output = [
      'Checking formatting...',
      '[warn] src/a.ts',
      "[error] src/b.ts: SyntaxError: ';' expected. (1:5)",
      '[error] > 1 | const x y',
      '[error]     |     ^',
      '[error] No files matching the pattern were found: "x/**".',
      '[error] No files matching the pattern were found: "y/**".',
      '[warn] Code style issues found in 2 files. Run Prettier with --write to fix.',
    ].join('\n');
    assert.deepEqual(prettierHits('client/')(output, root), [
      'client/src/a.ts',
      "client/src/b.ts SyntaxError: ';' expected. (1:5)",
      'No files matching the pattern were found: "x/**".',
      'No files matching the pattern were found: "y/**".',
    ]);
  });

  it('reads nothing from output with a line it does not know', () => {
    assert.equal(prettierHits('')('[warn] src/a.ts\nError: crashed', root), null);
  });

  it('reads nothing from a crash, whose message and stack are `[error]` lines naming no file', () => {
    const crash = [
      '[warn] src/a.ts',
      "[error] Cannot find package 'prettier-plugin-x' imported from C:\\repo\\noop.js",
      '[error]     at packageResolve (node:internal/modules/esm/resolve:873:9)',
    ];
    assert.equal(prettierHits('')(crash.join('\n'), root), null);
    assert.equal(prettierHits('')([crash[0], crash[2]].join('\n'), root), null);
  });
});

describe('checkDocsHits', () => {
  const hit = 'tests/helpers/a.ts:67:12 symbol-ref names StubRows.tsx::StubCheckbox, which is not there';

  it('reads each hit line, and no count line', () => {
    const output = [hit, '', '     1  symbol-ref', 'check-docs: 676 files checked, 1 hit'].join('\n');
    assert.deepEqual(checkDocsHits(output, root), [hit]);
  });

  it('reads nothing from output with a line it does not know, or whose total is not its hits’', () => {
    assert.equal(checkDocsHits(`${hit}\ncheck-docs: tests/x: no such file`, root), null);
    assert.equal(checkDocsHits(`${hit}\ncheck-docs: 676 files checked, 2 hits`, root), null);
  });
});

describe('e2eAreasHits', () => {
  const finding = 'tests/ui/a.spec.ts: "a test" is reached by no area: it needs a case ID of one, or an @area-x tag';

  it('reads each finding line, and not the count', () => {
    assert.deepEqual(e2eAreasHits(`${finding}\ncheck-e2e-areas: 601 tests checked, 1 finding\n`, root), [finding]);
  });

  it('reads nothing from output with no count, or whose count is not its findings’', () => {
    assert.equal(e2eAreasHits('check-e2e-areas: ENOENT: no such file', root), null);
    assert.equal(e2eAreasHits(`${finding}\ncheck-e2e-areas: 601 tests checked, 2 findings`, root), null);
  });
});
