// One `--grep` for a set of selectors: a test whose title opens with a case ID of the area
// or suite, or, for a whole area, that carries the area's tag. Playwright matches a grep against the test's
// whole title path (project, file, `describe`s, title) followed by its tags, so an ID counts
// only where it is in an ID list that ends in a colon, which is how `carriers.mts` reads a
// title's IDs, and a tag only as a whole word. The pattern is matched case-insensitively.

import { AREA_TAG_PREFIX, type Selector } from './areas.mts';

const SUITE_PART = String.raw`(?:\d+[a-z]?|[A-Z])`;
const ANY_ID = String.raw`[A-Z]+-${SUITE_PART}\.\d+`;
// What follows an ID of a list: more IDs, then the colon that ends it.
const END_OF_LIST = String.raw`(?=(?:\s*,\s*${ANY_ID})*\s*:)`;

/** A tag as a whole word: `@smoke` doesn't match `@smoke-slow`. */
export function tagPattern(tag: string): string {
  return String.raw`${tag}(?![\w-])`;
}

/** The `--grep` pattern, or null when no selector has an ID or a tag to match. */
export function grepFor(selectors: readonly Selector[]): string | null {
  const ids = [
    ...new Set(
      selectors.flatMap(({ area, suite }) =>
        area.prefix === null ? [] : [String.raw`${area.prefix}-${suite ?? SUITE_PART}\.\d+`],
      ),
    ),
  ];
  // A suite is a number of case IDs, and a tagged test has none, so only an area takes tags.
  const tags = [
    ...new Set(
      selectors.filter(({ suite }) => suite === null).map(({ area }) => tagPattern(`${AREA_TAG_PREFIX}${area.folder}`)),
    ),
  ];
  const parts = [...(ids.length > 0 ? [String.raw`(?<![\w-])(?:${ids.join('|')})${END_OF_LIST}`] : []), ...tags];
  return parts.length === 0 ? null : parts.join('|');
}
