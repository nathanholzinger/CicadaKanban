import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { resolveName } from './areas.mts';
import { parseArgs } from './args.mts';

describe('parseArgs', () => {
  it('hands every argument after smoke to Playwright', () => {
    assert.deepEqual(parseArgs(['smoke', '--headed', 'tests/ui/a.spec.ts']), {
      mode: 'smoke',
      passthrough: ['--headed', 'tests/ui/a.spec.ts'],
    });
  });

  it('reads the names before the first option, and passes the rest on', () => {
    const parsed = parseArgs(['area', 'TREE', 'drag-7', '--list', '--project', 'chromium']);
    assert.deepEqual(parsed, {
      mode: 'area',
      selectors: [resolveName('TREE'), resolveName('DRAG-7')],
      only: false,
      passthrough: ['--list', '--project', 'chromium'],
    });
  });

  it('takes --only from wherever it is, and does not pass it on', () => {
    assert.deepEqual(parseArgs(['area', 'ATT', '--headed', '--only', '--list']), {
      mode: 'area',
      selectors: [resolveName('ATT')],
      only: true,
      passthrough: ['--headed', '--list'],
    });
  });

  it('refuses an unknown mode, no name, and a name that is neither an area nor a suite', () => {
    assert.match((parseArgs([]) as { error: string }).error, /smoke" or "area/);
    assert.match((parseArgs(['full']) as { error: string }).error, /smoke" or "area/);
    assert.match((parseArgs(['area']) as { error: string }).error, /^name an area/);
    assert.match((parseArgs(['area', '--only']) as { error: string }).error, /^name an area/);
    assert.match((parseArgs(['area', 'TREE', 'NOPE-1']) as { error: string }).error, /"NOPE-1" is not an area/);
  });
});

describe('resolveName', () => {
  it('takes an area by its folder, or by its prefix in any case', () => {
    const tree = resolveName('project-tree')!;
    assert.equal(tree.area.prefix, 'TREE');
    assert.equal(tree.suite, null);
    assert.deepEqual(resolveName('tree'), tree);
    assert.deepEqual(resolveName('TREE'), tree);
  });

  it('takes a suite by its ID: a number, a number with a letter, or a capital', () => {
    assert.deepEqual(resolveName('DRAG-7'), { area: resolveName('DRAG')!.area, suite: '7' });
    assert.deepEqual(resolveName('tc-5A'), { area: resolveName('TC')!.area, suite: '5a' });
    assert.deepEqual(resolveName('TC-x'), { area: resolveName('TC')!.area, suite: 'X' });
  });

  it('takes a folder with no cases as an area, and refuses a suite of it', () => {
    assert.equal(resolveName('item-sheet')!.area.prefix, null);
    assert.equal(resolveName('item-sheet-1'), null);
  });

  it('refuses a name that is no area’s', () => {
    for (const name of ['', 'NOPE', 'NOPE-1', 'DRAG-', 'DRAG-1.2', 'DRAG-ab'])
      assert.equal(resolveName(name), null, name);
  });
});
