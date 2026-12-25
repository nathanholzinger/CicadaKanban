// Runs reversible source edits through fresh generation and real HTTP handlers. This is an
// explicit maintenance experiment, not a unit-test hook; every touched file is restored in finally,
// and the report prints there too, so a failed drill still shows what it measured.

import { readFile, writeFile, unlink } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compileConsumer, basicConsumer, optionalFieldConsumer, responseFieldConsumer } from './appCompiler.js';
import { artifactTargets } from './artifacts.js';

const server = fileURLToPath(new URL('../../server/', import.meta.url));
const source = new URL('../../server/src/schemas/items.ts', import.meta.url);
const projectSource = new URL('../../server/src/schemas/projects.ts', import.meta.url);
const temporary = new URL('../../server/tests/contracts/.field-drill.test.ts', import.meta.url);
const saved = await Promise.all(
  [source, projectSource, ...Object.values(artifactTargets)].map(
    async file => [file, await readFile(file, 'utf8')] as const,
  ),
);
const original = await readFile(source, 'utf8');
const baselineTypes = await readFile(artifactTargets.types, 'utf8');
const report: Record<string, unknown> = {};

function run(script: string, args: string[]) {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: server,
    encoding: 'utf8',
    timeout: 180000,
    windowsHide: true,
  });
  if (result.error) throw result.error;
  return { status: result.status, output: result.stdout + result.stderr };
}

/** A failed drill's error carries the evidence for why it failed. */
function fail(message: string, evidence: Record<string, unknown>): never {
  throw new Error(`${message}\n${JSON.stringify(evidence, null, 2)}`);
}

async function regenerate(changed: string, target = source, base = original) {
  if (changed === base) throw new Error('Field edit did not match its source');
  await writeFile(target, changed);
  const result = run(fileURLToPath(new URL('../../server/node_modules/tsx/dist/cli.mjs', import.meta.url)), [
    fileURLToPath(new URL('./generate.ts', import.meta.url)),
  ]);
  if (result.status !== 0) fail('Generation failed after the field edit', { output: result.output });
  return readFile(artifactTargets.types, 'utf8');
}

function test(path: string, args: string[] = []) {
  return run(fileURLToPath(new URL('../../server/node_modules/vitest/vitest.mjs', import.meta.url)), [
    'run',
    path,
    ...args,
  ]);
}

const imports = `import { expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../../src/index.js';
import { itemDetailSchema } from '../../src/schemas/items.js';
import { createCompatibilityFixture } from './compatibilityHarness.js';\n`;
const missingResponseConsumer = `import type { components } from './generated';
type Row = components['schemas']['ItemWrite'];
declare const existing: Omit<Row, 'contractNote'>;
export const row: Row = existing;`;

try {
  const optionalOld = compileConsumer(baselineTypes, optionalFieldConsumer);
  const optionalTypes = await regenerate(
    original.replace(
      'position: forbiddenPositionSchema,',
      'position: forbiddenPositionSchema,\n  clientNote: z.string().optional(),',
    ),
  );
  await writeFile(
    temporary,
    imports +
      `it('a new optional request field reaches real parsing', async () => {
    const { ids } = await createCompatibilityFixture();
    await request(app).patch('/api/items/' + ids.movingItem + '/move')
      .send({workphaseId: ids.todo, clientNote: 'note'}).expect(200);
    await request(app).patch('/api/items/' + ids.movingItem + '/move')
      .send({workphaseId: ids.todo, clientNote: 7}).expect(400);
  });`,
  );
  const optional = test(fileURLToPath(temporary));
  const optionalNew = compileConsumer(optionalTypes, optionalFieldConsumer);
  report.optionalRequest = {
    authoredShapeEdits: 1,
    oldDiagnostics: optionalOld,
    newDiagnostics: optionalNew,
    runtimeStatus: optional.status,
  };
  // The old types lack the field, so the consumer must fail there for the new success to mean anything.
  if (optional.status !== 0 || optionalNew.length || !optionalOld.length)
    fail('Optional request drift went undetected, or the drill is not measuring it', {
      oldDiagnostics: optionalOld,
      newDiagnostics: optionalNew,
      vitestOutput: optional.output,
    });

  const responseOld = compileConsumer(baselineTypes, missingResponseConsumer);
  const responseTypes = await regenerate(
    original.replace('title: z.string(),', 'title: z.string(),\n  contractNote: z.string(),'),
  );
  await writeFile(
    temporary,
    imports +
      `it('an unchanged response meets its contract', async () => {
    const { ids } = await createCompatibilityFixture();
    const response = await request(app).get('/api/items/' + ids.movingItem).expect(200);
    itemDetailSchema.parse(response.body);
  });`,
  );
  const response = test(fileURLToPath(temporary));
  const responseField = compileConsumer(responseTypes, responseFieldConsumer);
  const responseNew = compileConsumer(responseTypes, missingResponseConsumer);
  report.requiredResponse = {
    authoredShapeEdits: 1,
    newFieldDiagnostics: responseField,
    oldFixtureDiagnostics: responseOld,
    newFixtureDiagnostics: responseNew,
    runtimeStatus: response.status,
    missingFieldReported: response.output.includes('contractNote'),
  };
  if (
    responseOld.length ||
    responseField.length ||
    response.status === 0 ||
    !response.output.includes('contractNote') ||
    !responseNew.length
  )
    fail('Required response drift went undetected, or the drill baseline is not clean', {
      newFieldDiagnostics: responseField,
      oldFixtureDiagnostics: responseOld,
      newFixtureDiagnostics: responseNew,
      vitestOutput: response.output,
    });

  // The example is chosen by its corpus entry's name. A renamed entry runs nothing, so require a real
  // pass on the unedited code first: a skipped run cannot then pass for a detection.
  const nullWorkphaseExample = 'item explicit null workphase clears it';
  await writeFile(source, original);
  const nonNullOld = compileConsumer(baselineTypes, basicConsumer);
  const baseline = test('tests/contracts/apiCompatibility.test.ts', ['-t', nullWorkphaseExample]);
  if (baseline.status !== 0 || !/\b[1-9]\d* passed\b/.test(baseline.output) || nonNullOld.length)
    fail(`Nullability drill baseline is not clean: "${nullWorkphaseExample}" must pass and the consumer must compile`, {
      oldDiagnostics: nonNullOld,
      vitestOutput: baseline.output,
    });
  const nonNullTypes = await regenerate(
    original.replace('workphaseId: optionalReferenceSchema,', 'workphaseId: z.string().optional(),'),
  );
  const nonNull = test('tests/contracts/apiCompatibility.test.ts', ['-t', nullWorkphaseExample]);
  const nonNullNew = compileConsumer(nonNullTypes, basicConsumer);
  const expected200Received400 = /expected 400 to be 200/.test(nonNull.output);
  report.nullability = {
    authoredShapeEdits: 1,
    oldDiagnostics: nonNullOld,
    newDiagnostics: nonNullNew,
    unchangedCompatibilityStatus: nonNull.status,
    expected200Received400,
  };
  // Only the expected failure counts: a missing file, a lock failure or a killed child must not.
  if (nonNull.status === 0 || !expected200Received400 || !nonNullNew.length)
    fail('Nullability drift went undetected', {
      newDiagnostics: nonNullNew,
      vitestOutput: nonNull.output,
    });

  // A create and an edit read their fields one at a time, so a typed field added to their schema reaches
  // the document and the types whether or not the route reads it. The enforcement test is what notices.
  await writeFile(source, original);
  const enforcement = 'tests/contracts/requestEnforcement.test.ts';
  const enforcementBaseline = test(enforcement);
  if (enforcementBaseline.status !== 0 || !/\b[1-9]\d* passed\b/.test(enforcementBaseline.output))
    fail('Enforcement drill baseline is not clean: the unedited schemas must pass their routes', {
      vitestOutput: enforcementBaseline.output,
    });
  const projectOriginal = await readFile(projectSource, 'utf8');
  const unreadTypes = await regenerate(
    // The source's line endings may be either, so the edit keeps whichever it finds.
    projectOriginal.replace(
      /( {2}name: projectNameSchema\('name is required'\),)(\r?\n)/,
      '$1$2  clientNote: z.string().optional(),$2',
    ),
    projectSource,
    projectOriginal,
  );
  const unread = test(enforcement);
  report.unreadTypedField = {
    authoredShapeEdits: 1,
    typeGainedField: unreadTypes.includes('clientNote'),
    runtimeStatus: unread.status,
    unreadFieldReported: unread.output.includes('clientNote'),
  };
  if (!unreadTypes.includes('clientNote') || unread.status === 0 || !unread.output.includes('clientNote'))
    fail('A typed create field the route never reads went undetected', {
      typeGainedField: unreadTypes.includes('clientNote'),
      vitestOutput: unread.output,
    });
} finally {
  // Each restore has its own try, so one failed write cannot leave the rest of the tree edited.
  const problems: string[] = [];
  for (const [file, content] of saved) {
    try {
      await writeFile(file, content);
    } catch (error) {
      problems.push(`${fileURLToPath(file)}: ${error}`);
    }
  }
  try {
    await unlink(temporary);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') problems.push(`${fileURLToPath(temporary)}: ${error}`);
  }
  process.stdout.write(JSON.stringify(report, null, 2) + '\n');
  if (problems.length) {
    process.stderr.write(`Restore failed; inspect the working tree:\n${problems.join('\n')}\n`);
    process.exitCode = 1;
  }
}
