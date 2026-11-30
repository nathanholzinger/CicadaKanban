// The E2E areas, one per test-plan folder, and the names a command line can use for them.
// A test's area comes from its case IDs, with an `@area-<folder>` tag for a test that has
// none (or whose IDs don't name its area). `check-reachability.mts` holds this table to the
// catalog: every folder has a row, and a folder's cases carry its prefix.

import { CASE_SUITE } from '../check-docs/repoIndex.mts';

export interface Area {
  /** The test-plan folder, which is also the tag's suffix: `@area-<folder>`. */
  folder: string;
  /** The case-ID prefix of the folder's suites; null for a folder with no cases yet. */
  prefix: string | null;
}

export const AREAS: readonly Area[] = [
  { folder: 'board-drag-interaction', prefix: 'DRAG' },
  { folder: 'boards-columns-unsorted', prefix: 'BCU' },
  { folder: 'item-attachment', prefix: 'ATT' },
  { folder: 'item-positioning', prefix: 'TC' },
  { folder: 'item-sheet', prefix: null },
  { folder: 'item-status', prefix: 'STAT' },
  { folder: 'project-tree', prefix: 'TREE' },
];

export const AREA_TAG_PREFIX = '@area-';

/** The tag of an area's tests: `@area-project-tree`. */
export function areaTag(folder: string): string {
  return `${AREA_TAG_PREFIX}${folder}`;
}

/** The folder an area tag names; null for any other tag. */
export function folderOfTag(tag: string): string | null {
  return tag.startsWith(AREA_TAG_PREFIX) ? tag.slice(AREA_TAG_PREFIX.length) : null;
}

/** What a name on the command line selects: a whole area, or one suite of it. */
export type Selector = { area: Area; suite: null } | { area: Area; suite: string };

// An ID's prefix and suite part; a name takes any case, so `tc-5A` and `tc-x` are suites.
const SUITE_NAME = new RegExp(String.raw`^([A-Z]+)-(${CASE_SUITE})$`, 'i');

/**
 * An area by folder (`project-tree`) or prefix (`TREE`, any case), or a suite by its ID
 * (`DRAG-7`, `TC-5a`, `TC-X`). Null when the name is none of these.
 */
export function resolveName(name: string, areas: readonly Area[] = AREAS): Selector | null {
  const byFolder = areas.find(area => area.folder === name);
  if (byFolder) return { area: byFolder, suite: null };

  const byPrefix = areas.find(area => area.prefix !== null && area.prefix === name.toUpperCase());
  if (byPrefix) return { area: byPrefix, suite: null };

  const parts = SUITE_NAME.exec(name);
  const area = parts && areas.find(candidate => candidate.prefix === parts[1].toUpperCase());
  return parts && area ? { area, suite: normalizeSuite(parts[2]) } : null;
}

// A suite is digits and an optional lowercase letter (`5a`), or one capital (`X`).
function normalizeSuite(suite: string): string {
  return /^\d/.test(suite) ? suite.toLowerCase() : suite.toUpperCase();
}

/** What a name can be, for a usage message. */
export function nameHelp(areas: readonly Area[] = AREAS): string {
  const list = areas.map(area => (area.prefix === null ? area.folder : `${area.folder} (${area.prefix})`));
  return `an area (${list.join(', ')}) or a suite of one (DRAG-7, TC-5a)`;
}
