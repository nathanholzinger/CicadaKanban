// The command line: `[--accept <stage>=<text>]...`. Each `--accept` is an accepted failure: every hit
// in that stage whose line holds the text is accepted (`verdict.mts`). The form
// `--accept=<stage>=<text>` works too. With none, every failure fails the check.

import { acceptsHits, type Stage } from './stages.mts';

export interface Accept {
  stage: string;
  text: string;
}

export type ParsedArgs = { accepts: Accept[] } | { error: string };

export function parseArgs(args: readonly string[], stages: readonly Stage[]): ParsedArgs {
  const accepts: Accept[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    let entry: string | undefined;
    if (arg === '--accept') entry = args[++i];
    else if (arg.startsWith('--accept=')) entry = arg.slice('--accept='.length);
    else return { error: `unknown argument ${arg}` };

    const parsed = acceptOf(entry ?? '', stages);
    if ('error' in parsed) return parsed;
    accepts.push(parsed);
  }
  return { accepts };
}

function acceptOf(entry: string, stages: readonly Stage[]): Accept | { error: string } {
  const split = entry.indexOf('=');
  if (split < 0) return { error: `--accept needs <stage>=<text>, and got "${entry}"` };
  const stage = entry.slice(0, split);
  const text = entry.slice(split + 1);
  const known = stages.find(candidate => candidate.name === stage);
  if (!known) return { error: `unknown stage ${stage}; the stages are ${stages.map(s => s.name).join(', ')}` };
  if (!acceptsHits(known))
    return { error: `${stage} takes no accepted failure: no failure of its can be read as a hit` };
  if (text.trim() === '') return { error: `--accept ${stage}= needs the text of the hit it accepts` };
  return { stage, text };
}
