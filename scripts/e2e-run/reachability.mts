// What `npm run check:e2e-areas` decides: that the area table matches the test-plan catalog,
// and that every Playwright test is reachable by an area, which `npm run test:e2e:area`
// needs to run it. A test's area comes from the case IDs its title opens with (read as the
// catalog report reads them, from the test or a `describe` around it), or from an
// `@area-<folder>` tag on either.

import { AREA_TAG_PREFIX, AREAS, type Area } from './areas.mts';
import { leadingIds, type TestFile } from '../report-catalog/carriers.mts';

/** A case: the catalog folder of its suite, and its ID. */
export interface CatalogRow {
  folder: string;
  id: string;
}

export function areaTableFindings(
  folders: readonly string[],
  cases: readonly CatalogRow[],
  areas: readonly Area[] = AREAS,
): string[] {
  const findings: string[] = [];
  for (const folder of folders) {
    if (!areas.some(area => area.folder === folder)) findings.push(`${folder} has no row in areas.mts`);
  }
  for (const area of areas) {
    if (!folders.includes(area.folder)) findings.push(`areas.mts names ${area.folder}, which is no test-plan folder`);
  }
  const reported = new Set<string>();
  for (const { folder, id } of cases) {
    const area = areas.find(candidate => candidate.folder === folder);
    const prefix = id.slice(0, id.indexOf('-'));
    if (area && area.prefix !== prefix && !reported.has(`${folder} ${prefix}`)) {
      reported.add(`${folder} ${prefix}`);
      findings.push(`${folder} has the case ${id}, but areas.mts gives it the prefix ${area.prefix ?? 'none'}`);
    }
  }
  return findings;
}

/** The tests, by file and opening title, that no area reaches, and the tags that name no area. */
export function reachabilityFindings(files: readonly TestFile[], areas: readonly Area[] = AREAS): string[] {
  const prefixes = new Set(areas.flatMap(area => (area.prefix === null ? [] : [area.prefix])));
  const folders = new Set(areas.map(area => area.folder));
  const findings: string[] = [];

  for (const file of files) {
    for (const declaration of file.declarations) {
      const chain = [...declaration.within, declaration];
      const areaTags = chain.flatMap(link => link.tags).filter(tag => tag.startsWith(AREA_TAG_PREFIX));
      const where = `${file.path}: "${declaration.openings[0]}"`;

      for (const tag of areaTags) {
        if (!folders.has(tag.slice(AREA_TAG_PREFIX.length)))
          findings.push(`${where} is tagged ${tag}, which is no area`);
      }
      if (declaration.group) continue;

      const ids = chain.flatMap(link => link.openings.flatMap(leadingIds));
      const reached = areaTags.some(tag => folders.has(tag.slice(AREA_TAG_PREFIX.length)));
      if (!reached && !ids.some(id => prefixes.has(id.slice(0, id.indexOf('-'))))) {
        findings.push(
          `${where} is reached by no area: it needs a case ID of one, or an ${AREA_TAG_PREFIX}<folder> tag`,
        );
      }
    }
  }
  return findings;
}
