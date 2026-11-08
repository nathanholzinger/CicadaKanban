// Generates the integrated contract and client declarations from server-owned schemas.
// Tools remain isolated from the runtime dependency tree and do not import the database.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import { createRequire } from 'node:module';
import prettier from 'prettier';
import { createContractDocument } from '../../server/src/schemas/openapi.js';
import { generateTypes } from './document.js';

/** Every file generation writes. The field drills restore exactly these. */
export const artifactTargets = {
  openapi: new URL('../../server/contracts/openapi.json', import.meta.url),
  types: new URL('../../client/src/api/generated.ts', import.meta.url),
};

export async function renderContractArtifacts(): Promise<Map<string, string>> {
  const document = createContractDocument();
  const sources = [
    {
      path: artifactTargets.openapi,
      content: JSON.stringify(document),
      parser: 'json',
    },
    {
      path: artifactTargets.types,
      content: '// Generated from openapi.ts::createContractDocument; do not edit.\n' + (await generateTypes(document)),
      parser: 'typescript',
    },
  ];
  const result = new Map<string, string>();
  for (const source of sources) {
    const path = fileURLToPath(source.path);
    const config = await prettier.resolveConfig(path);
    const requireAtTarget = createRequire(path);
    result.set(
      path,
      await prettier.format(source.content, {
        ...config,
        plugins: config?.plugins?.map(plugin =>
          typeof plugin === 'string' ? requireAtTarget.resolve(plugin) : plugin,
        ),
        parser: source.parser,
      }),
    );
  }
  return result;
}

export function assertCurrentArtifact(path: string, actual: string, expected: string): void {
  if (actual !== expected) throw new Error(`Stale generated artifact: ${path}. Run npm run contracts:generate.`);
}

export async function writeOrCheckArtifacts(check: boolean) {
  for (const [path, content] of await renderContractArtifacts()) {
    if (check) assertCurrentArtifact(path, await readFile(path, 'utf8'), content);
    else {
      await mkdir(dirname(path), { recursive: true });
      await writeFile(path, content);
    }
    process.stdout.write(`${path}: ${check ? 'current' : 'generated'}\n`);
  }
}
