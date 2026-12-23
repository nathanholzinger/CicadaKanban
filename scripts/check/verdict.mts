// What `npm run check` decides from its commands' runs: each stage's outcome, and the report and
// exit status. A command that exits 0 passes, whatever it prints. One that fails is read for its
// hits, and each hit is accepted when an accepted failure of its stage holds text the hit's line
// holds. A stage fails on a hit no accepted failure matches, and on a failed command whose output
// its reader can't read, or that has no reader, since nothing it says can be matched. So with no
// accepted failure, any failure fails the check.

import type { Accept } from './args.mts';
import type { Stage } from './stages.mts';

export interface CommandRun {
  status: number;
  output: string;
}

export interface StageResult {
  stage: string;
  outcome: 'pass' | 'accepted' | 'fail';
  accepted: { hit: string; by: Accept }[];
  unaccepted: string[];
  /** The failed commands whose output reads as no hit. */
  unread: string[];
}

// eslint-disable-next-line no-control-regex -- the escape that starts a terminal color
const COLOR = /\x1b\[[0-9;]*m/g;

/** `runs` holds a run of each of the stage's commands, in its order. */
export function judgeStage(
  stage: Stage,
  runs: readonly CommandRun[],
  accepts: readonly Accept[],
  root: string,
): StageResult {
  const own = accepts.filter(accept => accept.stage === stage.name);
  const result: StageResult = { stage: stage.name, outcome: 'pass', accepted: [], unaccepted: [], unread: [] };
  stage.commands.forEach(({ dir, command, hits: reader }, i) => {
    const run = runs[i];
    if (!run) throw new Error(`no run of ${command}`);
    if (run.status === 0) return;
    const hits = reader?.(run.output.replace(COLOR, ''), root) ?? null;
    if (hits === null || hits.length === 0) {
      result.unread.push(`${dir}${dir ? ' ' : ''}${command} (exit ${run.status})`);
      return;
    }
    for (const hit of hits) {
      const by = own.find(accept => hit.includes(accept.text));
      if (by) result.accepted.push({ hit, by });
      else result.unaccepted.push(hit);
    }
  });
  if (result.unaccepted.length > 0 || result.unread.length > 0) result.outcome = 'fail';
  else if (result.accepted.length > 0) result.outcome = 'accepted';
  return result;
}

/** The report's lines and the check's exit status: 1 if any stage failed, 0 otherwise. */
export function report(
  results: readonly StageResult[],
  accepts: readonly Accept[],
): { lines: string[]; status: number } {
  const width = Math.max(...results.map(result => result.stage.length));
  const lines = ['', 'check: the stages'];
  for (const result of results) lines.push(`  ${result.stage.padEnd(width)}  ${outcomeOf(result)}`);

  const unaccepted = results.flatMap(result => [
    ...result.unaccepted.map(hit => `  ${result.stage}  ${hit}`),
    ...result.unread.map(command => `  ${result.stage}  ${command} failed, and its output above reads as no hit`),
  ]);
  if (unaccepted.length > 0) lines.push('check: failures not accepted', ...unaccepted);

  const accepted = results.flatMap(result =>
    result.accepted.map(({ hit, by }) => `  ${result.stage}  ${hit}  (by "${by.text}")`),
  );
  if (accepted.length > 0) lines.push('check: failures accepted', ...accepted);

  const unmatched = accepts.filter(accept => results.every(result => result.accepted.every(({ by }) => by !== accept)));
  if (unmatched.length > 0)
    lines.push('check: accepted failures that matched no hit', ...unmatched.map(a => `  ${a.stage}=${a.text}`));

  const failed = results.filter(result => result.outcome === 'fail').length;
  if (failed > 0) {
    lines.push(
      `check: failed: ${failed} of ${results.length} stages ${failed === 1 ? 'has' : 'have'} a failure not accepted`,
    );
    return { lines, status: 1 };
  }
  lines.push(
    accepted.length > 0
      ? `check: passed, with ${accepted.length} accepted ${accepted.length === 1 ? 'hit' : 'hits'}`
      : 'check: passed',
  );
  return { lines, status: 0 };
}

function outcomeOf(result: StageResult): string {
  const count = (n: number, what: string) => `${n} ${what}${n === 1 ? '' : 's'}`;
  if (result.outcome === 'pass') return 'pass';
  if (result.outcome === 'accepted') return `accepted: ${count(result.accepted.length, 'hit')}, each accepted`;
  const parts = [
    ...(result.unaccepted.length > 0 ? [`${count(result.unaccepted.length, 'hit')} not accepted`] : []),
    ...(result.unread.length > 0 ? [`${count(result.unread.length, 'command')} failed with no hit read`] : []),
    ...(result.accepted.length > 0 ? [`${count(result.accepted.length, 'hit')} accepted`] : []),
  ];
  return `FAIL: ${parts.join(', ')}`;
}
