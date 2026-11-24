// The command line: `smoke [playwright args…]` or `area <name>… [--only] [playwright args…]`.
// An area's names are the arguments before the first option, and each is an area or a suite
// (`areas.mts::resolveName`). `--only` counts anywhere among the options after the names, in
// area mode only, and drops the smoke phase; in smoke mode it goes to Playwright like every
// other argument. A grep (`-g`, `--grep`, `-G`, `--grep-invert`) is refused in both modes,
// since each phase's selection is the command's own.

import { nameHelp, resolveName, type Selector } from './areas.mts';

export type Request =
  | { mode: 'smoke'; passthrough: string[] }
  | { mode: 'area'; selectors: Selector[]; only: boolean; passthrough: string[] };

// The flag alone, with `=value`, or a short one with its value attached (`-gmodal`).
const GREP_FLAG = /^(?:-[gG].*|--grep(?:-invert)?(?:=.*)?)$/;

export function parseArgs(args: readonly string[]): Request | { error: string } {
  const [mode, ...rest] = args;
  if (mode !== 'smoke' && mode !== 'area') return { error: 'the first argument is "smoke" or "area"' };

  const grep = rest.find(arg => GREP_FLAG.test(arg));
  if (grep) {
    return { error: `${grep} is not passed through: narrow an area by a suite name, or run npx playwright test` };
  }
  if (mode === 'smoke') return { mode, passthrough: rest };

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
