// `npm run check -- [--accept <stage>=<text>]...`: the gate. Runs every command of every stage in turn
// (`stages.mts`), each to its end whatever the one before did, with its output as it prints, then
// reports each stage's outcome (`verdict.mts`). Exits 1 if a stage has a failure not accepted, 0
// otherwise, or 2 on a usage error.

import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseArgs } from './args.mts';
import { STAGE_NAMES, expandStage, type Command } from './stages.mts';
import { judgeStage, report, type CommandRun } from './verdict.mts';

const root = path.resolve(import.meta.dirname, '../..');
const stages = STAGE_NAMES.map(name =>
  expandStage(name, dir => JSON.parse(readFileSync(path.join(root, dir, 'package.json'), 'utf8')).scripts),
);
const parsed = parseArgs(process.argv.slice(2), stages);
if ('error' in parsed) {
  console.error(`check: ${parsed.error}`);
  process.exit(2);
}

// Runs a command as npm runs a script: through the shell, with the package's and the root's
// `node_modules/.bin` on the path. Its output goes to the terminal as it comes, and is kept for the
// hits, stdout's then stderr's.
function runCommand({ dir, command }: Command): Promise<CommandRun> {
  console.log(`\ncheck: running ${command}${dir ? ` in ${dir}` : ''}`);
  const env = { ...process.env };
  const pathKey = Object.keys(env).find(key => key.toUpperCase() === 'PATH') ?? 'PATH';
  env[pathKey] = [path.join(root, dir, 'node_modules/.bin'), path.join(root, 'node_modules/.bin'), env[pathKey]].join(
    path.delimiter,
  );
  return new Promise((resolve, reject) => {
    const child = spawn(command, { cwd: path.join(root, dir), env, shell: true });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8').on('data', (chunk: string) => {
      process.stdout.write(chunk);
      stdout += chunk;
    });
    child.stderr.setEncoding('utf8').on('data', (chunk: string) => {
      process.stderr.write(chunk);
      stderr += chunk;
    });
    child.on('error', reject);
    child.on('close', status => resolve({ status: status ?? 1, output: `${stdout}\n${stderr}` }));
  });
}

const results = [];
for (const stage of stages) {
  const runs: CommandRun[] = [];
  for (const command of stage.commands) runs.push(await runCommand(command));
  results.push(judgeStage(stage, runs, parsed.accepts, root));
}
const { lines, status } = report(results, parsed.accepts);
for (const line of lines) console.log(line);
process.exitCode = status;
