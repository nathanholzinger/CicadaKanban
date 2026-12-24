// How each tool's output names its hits, one line per hit, so an accepted failure can be matched
// against it (`verdict.mts`). A hit names its file by its path from the repo root, with forward
// slashes, then its line and column where the tool gives them, then the rest of what the tool says.
// A reader answers `null` for output it can't read whole: a line it doesn't know, or a count that
// doesn't match its hits. Then nothing the tool said can be matched, as when it crashed part way.

import path from 'node:path';

/** The hits in a failed command's output, its colors already stripped, or `null`. `root` is the repo's absolute path. */
export type HitReader = (output: string, root: string) => string[] | null;

const lines = (output: string) => output.split(/\r?\n/).filter(line => line.trim() !== '');
const slashes = (file: string) => file.replaceAll('\\', '/');
const fromRoot = (dir: string, file: string) => path.posix.normalize(`${dir}${slashes(file)}`);

// `tsc` names a file from the directory it runs in, `dir` from the repo root: `src/a.ts(3,7): error TS2322: …`.
// A message's further lines are indented, and an error with no file starts with `error`.
export function tscHits(dir: string): HitReader {
  return output => {
    const hits: string[] = [];
    for (const line of lines(output)) {
      const located = /^(\S.*?)\((\d+),(\d+)\): error (TS\d+): (.*)$/.exec(line);
      const unlocated = /^error (TS\d+): (.*)$/.exec(line);
      if (located) {
        const [, file, row, col, code, message] = located;
        hits.push(`${fromRoot(dir, file)}:${row}:${col} ${code} ${message}`);
      } else if (unlocated) hits.push(`${unlocated[1]} ${unlocated[2]}`);
      else if (!/^\s/.test(line) || hits.length === 0) return null;
    }
    return hits;
  };
}

// ESLint's stylish format: a file's absolute path on a line of its own, then one indented line per
// problem, `3:7  error  <message>  <rule>`, and near the end a summary line,
// `✖ N problems (E errors, W warnings)`, then an optional "potentially fixable" line. A warning fails
// no run, so it's no hit.
export const eslintHits: HitReader = (output, root) => {
  const prefix = `${slashes(root).replace(/\/$/, '')}/`;
  const hits: string[] = [];
  let file: string | null = null;
  let errors: number | null = null;
  for (const line of lines(output)) {
    const problem = /^\s+(\d+):(\d+)\s+(error|warning)\s+(.*?)\s*$/.exec(line);
    const count = /^✖ \d+ problems? \((\d+) errors?, \d+ warnings?\)$/.exec(line);
    if (problem) {
      const [, row, col, severity, rest] = problem;
      if (file === null) return null;
      const [message, rule] = splitRule(rest);
      if (severity === 'error') hits.push(`${file}:${row}:${col} ${rule ? `${rule} ` : ''}${message}`);
    } else if (count) errors = Number(count[1]);
    else if (/^\s+\d+ errors? and \d+ warnings? potentially fixable/.test(line)) continue;
    else if (/^([A-Za-z]:[\\/]|\/)/.test(line)) {
      const absolute = slashes(line.trim());
      file = absolute.startsWith(prefix) ? absolute.slice(prefix.length) : absolute;
    } else return null;
  }
  return errors === hits.length ? hits : null;
};

// The rule is the last column, set off by two or more spaces. A problem with no rule, such as a
// parsing error, has none.
function splitRule(rest: string): [string, string | null] {
  const columns = /^(.*\S)\s{2,}(\S+)$/.exec(rest);
  return columns ? [columns[1], columns[2]] : [rest, null];
}

// `prettier --check`: `[warn] <file>` for each file it would reformat, from the directory it runs in,
// `dir` from the repo root, and `[error] <file>: <message>` for one it can't read, whose code frame
// follows on `[error]` lines of its own. A pattern that matched no file is a hit as Prettier words it.
// Any other `[error]` line, such as a crash's message or its stack, is output it can't read.
export function prettierHits(dir: string): HitReader {
  return output => {
    const hits: string[] = [];
    for (const line of lines(output)) {
      if (/^(Checking formatting\.\.\.|All matched files use Prettier code style!)$/.test(line)) continue;
      const warn = /^\[warn\] (.*)$/.exec(line);
      const error = /^\[error\] (.*)$/.exec(line);
      if (warn) {
        if (!/^Code style issues /.test(warn[1])) hits.push(fromRoot(dir, warn[1].trim()));
      } else if (error) {
        const located = /^(\S+?\.[A-Za-z0-9]+): (.*)$/.exec(error[1]);
        if (located) hits.push(`${fromRoot(dir, located[1])} ${located[2]}`);
        else if (/^No files matching the pattern were found: /.test(error[1])) hits.push(error[1]);
        else if (!/^\s*(>\s*)?(\d+\s*)?\|/.test(error[1])) return null;
      } else return null;
    }
    return hits;
  };
}

// `npm run check:docs` prints each hit as `<file>:<line>:<col> <rule> <message>`, its file already
// from the repo root, then a count per rule and the total.
export const checkDocsHits: HitReader = output => {
  const hits: string[] = [];
  let total: number | null = null;
  for (const line of lines(output)) {
    const summary = /^check-docs: \d+ files checked.*, (\d+) hits?$/.exec(line);
    if (/^\S+:\d+:\d+ \S+ /.test(line)) hits.push(line);
    else if (summary) total = Number(summary[1]);
    else if (!/^\s+\d+ {2}\S+$/.test(line) && !line.startsWith('check-docs: skipped ')) return null;
  }
  return total === hits.length ? hits : null;
};

// `npm run check:e2e-areas` prints each finding on a line of its own, then their count.
export const e2eAreasHits: HitReader = output => {
  const all = lines(output);
  const summary = /^check-e2e-areas: \d+ tests checked, (\d+) findings?$/.exec(all.at(-1) ?? '');
  const findings = all.slice(0, -1);
  return summary && Number(summary[1]) === findings.length ? findings : null;
};
