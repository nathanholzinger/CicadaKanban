// One `--grep` for a set of selectors: a test that carries a case ID of the area or suite,
// or, for a whole area, the area's tag. Playwright matches a grep against the test's whole
// title path (project, file, each `describe`'s title and then its tags, then the test's
// title and tags), so a pattern can't anchor to the start of a title. An ID counts wherever
// it is in the path, in an ID list that ends in a colon, and a tag only as a whole word. That
// is looser than `carriers.mts::leadingIds`, which reads a title's opening: a title such as
// `after DRAG-7.3: foo` is selected here, and `check:e2e-areas` doesn't count its ID as
// reached. The ID grammar is the catalog's (`repoIndex.mts`). The pattern is matched
// case-insensitively.

import { CASE_ID, CASE_SUITE } from '../check-docs/repoIndex.mts';
import { areaTag, type Selector } from './areas.mts';

// What follows an ID of a list: more IDs, then the colon that ends it.
const END_OF_LIST = String.raw`(?=(?:\s*,\s*${CASE_ID})*\s*:)`;

/** A tag as a whole word: `@smoke` doesn't match `@smoke-slow`. */
export function tagPattern(tag: string): string {
  return String.raw`${tag}(?![\w-])`;
}

/** The `--grep` pattern, or null when no selector has an ID or a tag to match. */
export function grepFor(selectors: readonly Selector[]): string | null {
  const ids = [
    ...new Set(
      selectors.flatMap(({ area, suite }) =>
        area.prefix === null ? [] : [String.raw`${area.prefix}-${suite ?? CASE_SUITE}\.\d+`],
      ),
    ),
  ];
  // A suite is a number of case IDs, and a tagged test has none, so only an area takes tags.
  const tags = [
    ...new Set(selectors.filter(({ suite }) => suite === null).map(({ area }) => tagPattern(areaTag(area.folder)))),
  ];
  const parts = [...(ids.length > 0 ? [String.raw`(?<![\w-])(?:${ids.join('|')})${END_OF_LIST}`] : []), ...tags];
  return parts.length === 0 ? null : parts.join('|');
}
