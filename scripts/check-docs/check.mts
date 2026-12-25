// One file, end to end: extract its checkable text, run every rule over it, find any test
// whose title or tags the catalog tooling can't read, then apply its ignore markers. A marker
// that's malformed, or that covers nothing, is itself a finding, so exceptions stay visible
// and can't go stale.

import {
  extractBruno,
  extractFromSource,
  extractMarkdown,
  parseScript,
  unreadableParts,
  type Extracted,
  type IgnoreMarker,
  type UnreadablePart,
} from './extract.mts';
import { isBruno, isCode, isInTestPlans, isInWiki, isTestFile, wikiPageOfReadme } from './files.mts';
import type { RepoIndex } from './repoIndex.mts';
import { checkSegment, isRuleId, type FileContext, type Finding } from './rules.mts';

/**
 * `only` limits what's reported to the named rules. Every rule still runs, so a marker is
 * judged as in a full run: one that names several rules counts as used when any of them
 * fires, a rule that isn't reported included.
 */
export function checkFile(
  rel: string,
  text: string,
  index: RepoIndex,
  only: ReadonlySet<string> | null = null,
): Finding[] {
  const context = contextOf(rel);
  const { segments, markers, unreadable } = extract(rel, text);
  const findings = segments.flatMap((segment, i) => {
    const previous = segments[i - 1];
    const continues = previous?.source === segment.source && previous.line === segment.line - 1;
    return checkSegment(segment, context, index, continues ? previous.text : null);
  });
  findings.push(
    ...unreadable.map(({ part, ...at }) => ({ rule: 'test-title' as const, ...at, message: UNREADABLE[part] })),
  );
  return applyMarkers(findings, markers, only).sort((a, b) => a.line - b.line || a.col - b.col);
}

const UNREADABLE: Record<UnreadablePart['part'], string> = {
  title:
    "this test's title isn't written out in the call, where the catalog tooling reads case IDs and tags; write it there",
  tags: "this test's tags aren't written out as strings in the call, where the catalog tooling reads them; write them there",
};

/**
 * `unreadable`: where a test's title or tags can't be read, which only a test file has. That's
 * every test file, not only those in the folders the catalog reads
 * (`report-catalog/sources.mts::TEST_ROOTS`): this checker's own rules read a test's title
 * only where it's written in the call.
 */
function extract(rel: string, text: string): Extracted & { unreadable: UnreadablePart[] } {
  if (isBruno(rel)) return { ...extractBruno(text), unreadable: [] };
  if (!isCode(rel)) return { ...extractMarkdown(text), unreadable: [] };
  const sourceFile = parseScript(rel, text);
  return { ...extractFromSource(sourceFile), unreadable: isTestFile(rel) ? unreadableParts(sourceFile) : [] };
}

export function contextOf(rel: string): FileContext {
  return { path: rel, inWiki: isInWiki(rel), wikiPage: wikiPageOfReadme(rel), inTestPlans: isInTestPlans(rel) };
}

function applyMarkers(findings: Finding[], markers: IgnoreMarker[], only: ReadonlySet<string> | null): Finding[] {
  const kept: Finding[] = [];
  const valid = markers.filter(marker => markerProblem(marker) === null);
  const used = new Set<IgnoreMarker>();
  // A marker naming no rule, or an unknown one, may be a typo of a reported rule.
  const reported = (marker: IgnoreMarker): boolean =>
    only === null || marker.rules.length === 0 || marker.rules.some(rule => only.has(rule) || !isRuleId(rule));

  for (const marker of markers) {
    const problem = markerProblem(marker);
    if (problem && reported(marker))
      kept.push({ rule: 'ignore-marker', line: marker.line, col: marker.col, message: problem });
  }
  for (const finding of findings) {
    const marker = valid.find(m => m.targetLine === finding.line && m.rules.includes(finding.rule));
    if (marker) used.add(marker);
    else if (only === null || only.has(finding.rule)) kept.push(finding);
  }
  for (const marker of valid) {
    if (used.has(marker) || !reported(marker)) continue;
    kept.push({
      rule: 'ignore-marker',
      line: marker.line,
      col: marker.col,
      message: `nothing on the next line breaks ${marker.rules.join(', ')}; remove the marker`,
    });
  }
  return kept;
}

function markerProblem(marker: IgnoreMarker): string | null {
  if (marker.rules.length === 0) return 'the marker names no rule';
  const unknown = marker.rules.filter(rule => !isRuleId(rule));
  if (unknown.length > 0) return `the marker names unknown rules: ${unknown.join(', ')}`;
  if (marker.reason === '') return 'the marker gives no reason after " -- "';
  return null;
}
