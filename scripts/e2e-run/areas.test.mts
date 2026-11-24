import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { areaTag, folderOfTag, resolveName } from './areas.mts';

describe('areaTag and folderOfTag', () => {
  it('make an area’s tag from its folder, and read the folder back', () => {
    assert.equal(areaTag('project-tree'), '@area-project-tree');
    assert.equal(folderOfTag(areaTag('project-tree')), 'project-tree');
  });

  it('read no folder from a tag that is not an area’s', () => {
    assert.equal(folderOfTag('@smoke'), null);
    assert.equal(folderOfTag('area-project-tree'), null);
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
