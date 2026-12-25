import assert from 'node:assert/strict';
import path from 'node:path';
import { describe, it } from 'node:test';
import { checkFile } from './check.mts';
import {
  DEFAULT_SCOPE,
  TRANSIENT_DIR,
  TRANSIENT_FOLDERS,
  defaultFiles,
  isBruno,
  isCheckable,
  isCode,
  isInTestPlans,
  isInWiki,
  isNeverChecked,
  isSuiteFile,
  isTestFile,
  resolveLink,
  wikiPageAt,
  wikiPageOfReadme,
} from './files.mts';
import { buildIndex } from './repoIndex.mts';

describe('the transient folders', () => {
  it('are one list: each is never checked, counts as transient, and is flagged when a file in it is named', () => {
    const index = buildIndex({
      wikiPages: new Map(),
      codeFiles: [],
      readCode: () => '',
      transientFiles: TRANSIENT_FOLDERS.map(folder => `docs/${folder}/plan.md`),
      otherFileNames: new Set(),
      suites: new Map(),
    });
    for (const folder of TRANSIENT_FOLDERS) {
      const file = `docs/${folder}/plan.md`;
      assert.ok(isNeverChecked(file), `${folder} is never checked`);
      assert.ok(TRANSIENT_DIR.test(file), `${folder} counts as transient`);
      const rules = checkFile('client/src/a.ts', `// See ${file} for why.`, index).map(finding => finding.rule);
      assert.deepEqual(rules, ['transient-link'], `${folder} is flagged`);
    }
  });
});

describe('the docs layout', () => {
  it('includes root and nested agent instructions in the default scope', () => {
    const files = defaultFiles(path.resolve(import.meta.dirname, '../..'));
    assert.ok(files.includes('AGENTS.md'));
    assert.ok(files.includes('client/src/components/workflow/AGENTS.md'));
  });

  it('reads a wiki page from its folder or its README, and a file as a page only by its README', () => {
    assert.equal(wikiPageAt('docs/wiki/item-attachment/README.md'), 'item-attachment');
    assert.equal(wikiPageAt('docs/wiki/item-attachment/'), 'item-attachment');
    assert.equal(wikiPageAt('docs/wiki/item-attachment/notes.md'), null);
    assert.equal(wikiPageAt('docs/wiki/README.md'), null);
    assert.equal(wikiPageOfReadme('docs/wiki/item-attachment/README.md'), 'item-attachment');
    assert.equal(wikiPageOfReadme('docs/wiki/item-attachment/'), null);
    assert.equal(wikiPageOfReadme('docs/wiki/README.md'), null);
  });

  it('tells the wiki from the test plans', () => {
    assert.ok(isInWiki('docs/wiki/item-attachment/README.md') && !isInTestPlans('docs/wiki/item-attachment/README.md'));
    assert.ok(isInTestPlans('docs/test-plans/item-attachment/INDEX.md') && !isInWiki('docs/test-plans/x.md'));
  });

  it('resolves a relative link from the linking file, and leaves a URL or a bare anchor alone', () => {
    const from = 'docs/wiki/item-attachment/README.md';
    assert.equal(
      resolveLink(from, '../board-drag-interaction/README.md#7.1'),
      'docs/wiki/board-drag-interaction/README.md',
    );
    assert.equal(resolveLink(from, 'https://example.com/a'), null);
    assert.equal(resolveLink(from, '#8'), null);
  });
});

describe('isSuiteFile', () => {
  it('takes every test-plan Markdown file but the README and INDEX files', () => {
    assert.ok(isSuiteFile('docs/test-plans/item-attachment/att-4-legal-parent-depth-cap.md'));
    assert.ok(!isSuiteFile('docs/test-plans/README.md'));
    assert.ok(!isSuiteFile('docs/test-plans/item-attachment/INDEX.md'));
    assert.ok(!isSuiteFile('docs/wiki/item-attachment/README.md'));
  });
});

describe('isTestFile', () => {
  it('takes a .test or .spec file of TypeScript, and nothing else', () => {
    assert.ok(isTestFile('client/src/lib/effectiveStatus.test.ts'));
    assert.ok(isTestFile('client/src/components/KanbanCard.test.tsx'));
    assert.ok(isTestFile('tests/ui/drag-backlog-list.spec.ts'));
    assert.ok(isTestFile('scripts/check-docs/extract.test.mts'));
    assert.ok(!isTestFile('client/src/lib/effectiveStatus.ts'));
    assert.ok(!isTestFile('client/src/test/itemFixture.ts'));
    assert.ok(!isTestFile('docs/test-plans/README.md'));
  });
});

describe('Bruno requests', () => {
  it('are checkable under bruno/, and in the default scope, and are neither code nor Markdown', () => {
    assert.ok(isBruno('bruno/items/move-item.bru') && isCheckable('bruno/items/move-item.bru'));
    assert.ok(!isCode('bruno/items/move-item.bru'));
    assert.ok(DEFAULT_SCOPE.includes('bruno'));
  });

  it('are not read outside bruno/, and a code or Markdown file is not a request', () => {
    assert.ok(!isBruno('docs/wiki/move-item.bru') && !isCheckable('docs/wiki/move-item.bru'));
    assert.ok(!isBruno('client/src/a.ts') && isCode('client/src/a.ts'));
    assert.ok(!isBruno('bruno/README.md') && !isCode('bruno/README.md'));
  });
});
