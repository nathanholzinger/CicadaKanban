// The command line: `smoke [playwright args…]` or `area <name>… [--only] [playwright args…]`.
// An area's names are the arguments before the first option, and each is an area or a suite
// (`areas.mts::resolveName`). `--only`, wherever it is, drops the smoke phase; every other
// argument goes to Playwright as written.

import { nameHelp, resolveName, type Selector } from './areas.mts';

export type Request =
  | { mode: 'smoke'; passthrough: string[] }
  | { mode: 'area'; selectors: Selector[]; only: boolean; passthrough: string[] };

export function parseArgs(args: readonly string[]): Request | { error: string } {
  const [mode, ...rest] = args;
  if (mode === 'smoke') return { mode, passthrough: rest };
  if (mode !== 'area') return { error: 'the first argument is "smoke" or "area"' };

  const firstOption = rest.findIndex(arg => arg.startsWith('-'));
  const names = firstOption < 0 ? rest : rest.slice(0, firstOption);
  const options = firstOption < 0 ? [] : rest.slice(firstOption);
  if (names.length === 0) return { error: `name ${nameHelp()}` };

  const selectors: Selector[] = [];
  for (const name of names) {
    const selector = resolveName(name);
    if (!selector) return { error: `"${name}" is not ${nameHelp()}` };
    selectors.push(selector);
  }
  return { mode, selectors, only: options.includes('--only'), passthrough: options.filter(arg => arg !== '--only') };
}
