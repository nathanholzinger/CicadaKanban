import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { STAGE_NAMES, acceptsHits, expandStage, type ScriptsOf } from './stages.mts';

const root = path.join(import.meta.dirname, '../..');
const realScripts: ScriptsOf = dir => JSON.parse(readFileSync(path.join(root, dir, 'package.json'), 'utf8')).scripts;
const commandsOf = (name: string, scriptsOf: ScriptsOf) =>
  expandStage(name, scriptsOf).commands.map(({ dir, command }) => `${dir}|${command}`);

describe('expandStage', () => {
  it('follows npm run and npm --prefix run through every && into the commands they end in', () => {
    const scripts: Record<string, Record<string, string>> = {
      '': { all: 'npm run a && npm --prefix pkg run b', a: 'tsc -p one.json && tsc -p two.json' },
      'pkg/': { b: 'eslint . && npm run c', c: 'vitest run' },
    };
    assert.deepEqual(
      commandsOf('all', dir => scripts[dir]),
      ['|tsc -p one.json', '|tsc -p two.json', 'pkg/|eslint .', 'pkg/|vitest run'],
    );
  });

  it('refuses a script that is not there, or an npm call it cannot follow', () => {
    assert.throws(() => expandStage('all', () => ({ all: 'npm run gone' })), /has no script gone/);
    assert.throws(() => expandStage('all', () => ({ all: 'npm exec tsc' })), /can't follow/);
  });

  it('gives each command its tool’s reader, and none to a test runner', () => {
    const stage = expandStage('all', () => ({
      all: 'tsc -p a && eslint . && prettier --check "x" && node scripts/check-docs/main.mts && vitest run',
    }));
    assert.deepEqual(
      stage.commands.map(command => command.hits !== null),
      [true, true, true, true, false],
    );
    assert.equal(acceptsHits(stage), false);
  });
});

describe('the stages', () => {
  it('are typecheck, each script npm run lint chains, format:check and test:unit, which npm run check runs', () => {
    const scripts = realScripts('');
    assert.equal(scripts.check, 'node scripts/check/main.mts');
    const linted = scripts.lint.split(' && ').map(part => part.replace(/^npm run /, ''));
    assert.deepEqual(STAGE_NAMES, ['typecheck', ...linted, 'format:check', 'test:unit']);
    assert.deepEqual(linted, ['check:docs', 'check:e2e-areas', 'lint:client', 'lint:server', 'lint:root']);
  });

  it('run each tsc on its own, and take an accepted failure in every stage but the unit tests', () => {
    const stages = STAGE_NAMES.map(name => expandStage(name, realScripts));
    const typecheck = stages[0].commands;
    assert.ok(typecheck.length > 4 && typecheck.every(({ command }) => /^tsc /.test(command)));
    assert.deepEqual(
      stages.filter(stage => !acceptsHits(stage)).map(stage => stage.name),
      ['test:unit'],
    );
  });
});
