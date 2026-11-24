import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { resolveName } from './areas.mts';
import { grepFor, tagPattern } from './grep.mts';

// Playwright matches the pattern, case-insensitively, against the test's title path joined by
// spaces: the project, the file, each `describe`'s title and then its tags, then the test's
// title and its tags.
const matches = (names: string[], titlePath: string): boolean => {
  const grep = grepFor(names.map(name => resolveName(name)!));
  return grep !== null && new RegExp(grep, 'i').test(titlePath);
};
const pathOf = (title: string, tags = ''): string => `chromium ui/some.spec.ts ${title} ${tags}`.trim();

describe('grepFor: IDs', () => {
  it('matches a title that opens with an ID of the area, or of the suite', () => {
    assert.ok(matches(['DRAG'], pathOf('DRAG-7.3: a title')));
    assert.ok(matches(['DRAG-7'], pathOf('DRAG-7.3: a title')));
    assert.ok(!matches(['DRAG-5'], pathOf('DRAG-7.3: a title')));
    assert.ok(!matches(['TREE'], pathOf('DRAG-7.3: a title')));
  });

  it('matches an ID anywhere in the opening list, and a describe’s ID for the tests inside', () => {
    assert.ok(matches(['DRAG-7'], pathOf('DRAG-1.1, DRAG-7.2, TREE-1.1: a title')));
    assert.ok(matches(['TREE'], pathOf('DRAG-1.1, DRAG-7.2, TREE-1.1: a title')));
    assert.ok(matches(['DRAG-7'], `chromium ui/a.spec.ts DRAG-7.1: group a test with no ID`));
  });

  it('keeps a suite number whole: 5 is not 5a, and 1 is not 10 or 12', () => {
    assert.ok(!matches(['TC-5'], pathOf('TC-5a.1: a title')));
    assert.ok(matches(['TC-5a'], pathOf('TC-5a.1: a title')));
    assert.ok(!matches(['DRAG-1'], pathOf('DRAG-12.1: a title')));
    assert.ok(!matches(['DRAG-1'], pathOf('DRAG-10.2: a title')));
    assert.ok(matches(['TC-X'], pathOf('TC-X.3: a cross-cutting case')));
  });

  it('ignores an ID that is only mentioned: not in a list ending in a colon, or inside a longer word', () => {
    assert.ok(!matches(['DRAG-7'], pathOf('a title about DRAG-7.3 and why')));
    assert.ok(!matches(['DRAG-7'], pathOf('delegates to DRAG-7.3 first: a title')));
    assert.ok(!matches(['DRAG-7'], pathOf('MYDRAG-7.3: a title')));
    assert.ok(!matches(['DRAG-7'], pathOf('X-DRAG-7.3: a title')));
  });

  it('matches an ID list that ends in a colon anywhere in the path, which leadingIds would not read', () => {
    assert.ok(matches(['DRAG-7'], pathOf('after DRAG-7.3: a title')));
  });

  it('does not match a file name that looks like a suite', () => {
    assert.ok(!matches(['DRAG-7'], 'chromium ui/drag-7-hierarchy-modal.spec.ts a title'));
  });
});

describe('grepFor: tags', () => {
  it('matches an area’s tag for the whole area, as a whole word', () => {
    assert.ok(matches(['project-tree'], pathOf('a title', '@area-project-tree')));
    assert.ok(matches(['TREE'], pathOf('a title', '@smoke @area-project-tree')));
    assert.ok(!matches(['TREE'], pathOf('a title', '@area-project-tree-extra')));
    assert.ok(!matches(['TREE'], pathOf('a title', '@area-item-attachment')));
  });

  it('gives a suite no tags: a tagged test has no suite number', () => {
    assert.ok(!matches(['TREE-4'], pathOf('a title', '@area-project-tree')));
  });

  it('matches only the tag for an area that has no cases yet', () => {
    assert.ok(matches(['item-sheet'], pathOf('a title', '@area-item-sheet')));
    assert.ok(!matches(['item-sheet'], pathOf('DRAG-1.1: a title')));
  });
});

describe('tagPattern', () => {
  const has = (tag: string, titlePath: string): boolean => new RegExp(tagPattern(tag), 'i').test(titlePath);

  it('matches a tag as a whole word, not as the start of a longer one', () => {
    assert.ok(has('@smoke', pathOf('a title', '@smoke')));
    assert.ok(has('@smoke', pathOf('a title', '@area-project-tree @smoke')));
    assert.ok(!has('@smoke', pathOf('a title', '@smoked')));
    assert.ok(!has('@smoke', pathOf('a title', '@smoke-slow')));
    assert.ok(!has('@smoke', pathOf('a title', '@area-project-tree')));
  });
});

describe('grepFor: several names', () => {
  it('matches a test of any of them', () => {
    assert.ok(matches(['TREE-4', 'ATT'], pathOf('TREE-4.1: a title')));
    assert.ok(matches(['TREE-4', 'ATT'], pathOf('ATT-2.1: a title')));
    assert.ok(!matches(['TREE-4', 'ATT'], pathOf('TREE-5.1: a title')));
  });

  it('has nothing to match when no name has an ID or a tag, so no names', () => {
    assert.equal(grepFor([]), null);
  });
});
