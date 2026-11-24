import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { parseScript, testDeclarations } from '../check-docs/extract.mts';
import type { TestFile } from '../report-catalog/carriers.mts';
import type { Area } from './areas.mts';
import { areaTableFindings, reachabilityFindings } from './reachability.mts';

const areas: Area[] = [
  { folder: 'alpha', prefix: 'AL' },
  { folder: 'beta', prefix: 'BE' },
  { folder: 'gamma', prefix: null },
];
const file = (...lines: string[]): TestFile => ({
  path: 'tests/ui/a.spec.ts',
  declarations: testDeclarations(parseScript('tests/ui/a.spec.ts', lines.join('\n'))),
});

describe('reachabilityFindings', () => {
  it('passes a test whose title opens with an ID of an area', () => {
    assert.deepEqual(reachabilityFindings([file("test('AL-1.1, ZZ-9.9: one', () => {});")], areas), []);
  });

  it('passes a test with an area tag and no ID, and a test under a describe that has either', () => {
    const text = [
      "test('plain', { tag: ['@smoke', '@area-beta'] }, () => {});",
      "test.describe('AL-2.1: group', () => { test('inside', () => {}); });",
      "test.describe('tagged', { tag: '@area-gamma' }, () => { test('inside too', () => {}); });",
    ];
    assert.deepEqual(reachabilityFindings([file(...text)], areas), []);
  });

  it('flags a test with no ID and no area tag, by file and title', () => {
    const findings = reachabilityFindings([file("test('stray', { tag: ['@smoke'] }, () => {});")], areas);
    assert.equal(findings.length, 1);
    assert.match(findings[0], /tests\/ui\/a\.spec\.ts: "stray" is reached by no area/);
  });

  it('flags a test whose ID has a prefix no area has, and one whose title only mentions an ID', () => {
    const findings = reachabilityFindings(
      [file("test('ZZ-1.1: unknown prefix', () => {});", "test('mentions AL-1.1 in passing', () => {});")],
      areas,
    );
    assert.equal(findings.length, 2);
  });

  it('flags a test whose title computes its start, unless it is tagged', () => {
    const findings = reachabilityFindings(
      [file('test(`${id}: computed`, () => {});', "test(`${id}: tagged`, { tag: ['@area-alpha'] }, () => {});")],
      areas,
    );
    assert.equal(findings.length, 1);
    assert.match(findings[0], /computed/);
  });

  it('flags an area tag that names no area, even on a test an ID reaches', () => {
    const findings = reachabilityFindings([file("test('AL-1.1: x', { tag: ['@area-alpa'] }, () => {});")], areas);
    assert.equal(findings.length, 1);
    assert.match(findings[0], /@area-alpa, which is no area/);
  });

  it('counts a skipped test, which is still listed', () => {
    assert.equal(reachabilityFindings([file("test.skip('stray', () => {});")], areas).length, 1);
  });
});

describe('areaTableFindings', () => {
  it('passes a table that has a row for every folder and the prefix of its cases', () => {
    const cases = [
      { folder: 'alpha', id: 'AL-1.1' },
      { folder: 'beta', id: 'BE-4.2' },
    ];
    assert.deepEqual(areaTableFindings(['alpha', 'beta', 'gamma'], cases, areas), []);
  });

  it('flags a folder with no row, and a row with no folder', () => {
    const findings = areaTableFindings(['alpha', 'beta', 'delta'], [], areas);
    assert.deepEqual(findings, [
      'delta has no row in areas.mts',
      'areas.mts names gamma, which is no test-plan folder',
    ]);
  });

  it('flags a folder whose cases carry another prefix than its row’s, once per prefix', () => {
    const cases = [
      { folder: 'alpha', id: 'XX-1.1' },
      { folder: 'alpha', id: 'XX-1.2' },
      { folder: 'gamma', id: 'GA-1.1' },
    ];
    assert.deepEqual(areaTableFindings(['alpha', 'beta', 'gamma'], cases, areas), [
      'alpha has the case XX-1.1, but areas.mts gives it the prefix AL',
      'gamma has the case GA-1.1, but areas.mts gives it the prefix none',
    ]);
  });
});
