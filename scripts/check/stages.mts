// The stages `npm run check` runs, in order, and the commands each one runs. A stage is a root npm
// script. Its `&&` chain is followed through `npm run` and `npm --prefix <dir> run` into the
// commands it ends in, so each command runs on its own and one's failure hides no other's. Each
// command's hit reader comes from its tool. A command no reader reads, such as a test runner, can't
// have a failure accepted, and neither can its stage.

import path from 'node:path';
import { checkDocsHits, e2eAreasHits, eslintHits, prettierHits, tscHits, type HitReader } from './hits.mts';

export const STAGE_NAMES = [
  'typecheck',
  'check:docs',
  'check:e2e-areas',
  'lint:client',
  'lint:server',
  'lint:root',
  'format:check',
  'test:unit',
] as const;

export interface Command {
  /** The directory it runs in, from the repo root: `''`, or a path ending in `/`. */
  dir: string;
  command: string;
  hits: HitReader | null;
}

export interface Stage {
  name: string;
  commands: Command[];
}

/** A package's npm scripts, by its directory from the repo root. */
export type ScriptsOf = (dir: string) => Record<string, string>;

export function expandStage(name: string, scriptsOf: ScriptsOf): Stage {
  return { name, commands: expand('', name, scriptsOf) };
}

function expand(dir: string, script: string, scriptsOf: ScriptsOf): Command[] {
  const body = scriptsOf(dir)[script];
  if (body === undefined) throw new Error(`${dir || './'}package.json has no script ${script}`);
  return body.split(' && ').flatMap(part => {
    const run = /^npm run (\S+)$/.exec(part);
    if (run) return expand(dir, run[1], scriptsOf);
    const prefixed = /^npm --prefix (\S+) run (\S+)$/.exec(part);
    if (prefixed) return expand(`${path.posix.join(dir, prefixed[1])}/`, prefixed[2], scriptsOf);
    if (/^npm\b/.test(part)) throw new Error(`${script} runs ${part}, which the check can't follow`);
    return [{ dir, command: part, hits: readerFor(part, dir) }];
  });
}

function readerFor(command: string, dir: string): HitReader | null {
  if (/^tsc\b/.test(command)) return tscHits(dir);
  if (/^eslint\b/.test(command)) return eslintHits;
  if (/^prettier --check\b/.test(command)) return prettierHits(dir);
  if (command === 'node scripts/check-docs/main.mts') return checkDocsHits;
  if (command === 'node scripts/e2e-run/check-reachability.mts') return e2eAreasHits;
  return null;
}

/** Whether a failure of the stage can be accepted: a hit reader reads each of its commands. */
export const acceptsHits = (stage: Stage) => stage.commands.every(command => command.hits !== null);
