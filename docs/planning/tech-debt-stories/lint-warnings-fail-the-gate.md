# Lint Warnings Fail the Gate

**Type:** tech-debt story · **Written:** 2026-11-24 by the Architect, from Nathan's ask · **Ready for:** Nathan's approval · **Sequenced:** no dependencies; best before the Quick Items epic's client work starts

## Goal

Make `npm run check` fail on a lint warning, as it does on an error.

**The gap today:**
- **Each workspace lints with a bare `eslint .`:**
  - `client/package.json`'s `lint`;
  - `server/package.json`'s `lint`;
  - the root `package.json`'s `lint:root`.

  ESLint exits 0 when it finds only warnings, so the gate passes them.
- **`react-hooks/exhaustive-deps` is the case that matters.** The client's config (`reactHooks.configs.flat.recommended`) sets it to `warn`. So an effect, memo or callback whose dependency array leaves something out passes the gate, and it reads an out-of-date value at run time. Nothing catches it before an audit's correctness pass.

**What's at warning level today** (eslint 10.3, read from the three configs):
- **The client:**
  - `react-hooks/exhaustive-deps`;
  - `react-refresh/only-export-components`.
- **All three workspaces:** ESLint's report of an unused `eslint-disable` directive (`reportUnusedDisableDirectives` defaults to `warn`). A misplaced directive suppresses nothing and only adds this warning (`client/src/AGENTS.md`, "Toolchain quirks").
- **The server and root configs** (`js` and `typescript-eslint` recommended) set every other rule to error.

**What it costs today: nothing to fix.**
- On 2026-11-24, `eslint . --format json` found 0 warnings and 0 errors in each workspace: 162 client files, 157 server files and 151 root files.
- No source line suppresses `exhaustive-deps`.
- The 9 `eslint-disable` directives in source suppress other rules:
  - `react-hooks/set-state-in-effect` (3);
  - `react-refresh/only-export-components` (4);
  - `@typescript-eslint/no-unused-vars` (1);
  - `no-empty-pattern` (1).

  The switch leaves all of them as they are.

**Out of scope:**
- **Turning on new rules or plugins.**
- **Requiring a reason on every directive by lint**, such as with `eslint-comments/require-description`. `.claude/guides/code-comments.md` ("Directive comments") holds that rule by hand. One directive breaks it: `tests/fixtures.ts`'s `no-empty-pattern` suppression has no ` -- ` reason. That's the QA Engineer's file, so it's noted under Open questions, not fixed here.
- **Prettier.** `format:check` already fails the gate.

## Inbound deferrals

## Decisions

- **The gate fails on a lint warning as it does on an error** (Nathan, 2026-11-24).
- **Recommended (the Architect), for Nathan's approval: `--max-warnings 0` on each of the three lint scripts,** rather than raising `exhaustive-deps` to `error` in the client's config.
  - One flag covers every warning-level rule, including ones a future plugin or upgrade brings in, and the unused-directive report.
  - Raising single rules covers only the rules someone remembers to raise.
  - The editor still shows a warning in yellow while you type. Only the gate treats the two alike.
- **What it changes:**
  - **Every new `react-refresh/only-export-components` hit fails the gate.** That rule guards Fast Refresh, a dev convenience, and the code already suppresses it four times with a reason. See Open questions.
  - **A stale or misplaced `eslint-disable` directive fails the gate.** Today it only warns.

## Work, in batches

**Batch 1, the switch and its docs.** A Coder session handles the scripts; the Architect handles the `.claude/` line (see Handoff).
1. **Probe, before the change** (`.claude/personas/coder.md`, "a defect is reproduced before you fix it"). Plant one warning per workspace:
   - an entry deleted from a `useEffect` dependency array in a client file;
   - an unused `eslint-disable-next-line` in a server file;
   - an unused one in a `tests/` file.

   Run `npm run lint:client`, `lint:server` and `lint:root`. Each exits 0 and reports the warning.
2. **Add `--max-warnings 0` to each script:**
   - `client/package.json`'s `lint`: `eslint . --max-warnings 0`;
   - `server/package.json`'s `lint`: the same;
   - the root `package.json`'s `lint:root`: the same.
3. **Probe, after the change.** The three runs now exit non-zero. Then revert the three planted warnings.
4. **The area file, owned by whoever changes the code:** `client/src/AGENTS.md`, "Toolchain quirks". The misplaced-directive line says the directive "adds an 'unused eslint-disable directive' warning". It becomes: "…a warning, which fails the gate."
5. **`npm run check` passes.**

## Code map

| File | Batch | Change |
|---|---|---|
| `client/package.json` | 1 | `lint` takes `--max-warnings 0` |
| `server/package.json` | 1 | `lint` takes `--max-warnings 0` |
| `package.json` | 1 | `lint:root` takes `--max-warnings 0` |
| `client/src/AGENTS.md` | 1 | The misplaced-directive quirk says the warning fails the gate |
| `.claude/guides/react-components.md` | 1 | The hooks rule no longer says the gate passes an `exhaustive-deps` warning (the Architect) |

## Acceptance

- **Each of the three lint scripts exits non-zero on a warning**, shown by the probe failing after the change and passing before it.
- **`npm run check` passes,** with 0 warnings in each workspace.
- **No instruction file says the gate passes a lint warning.** Grep `.claude/` and every `AGENTS.md` for "only warns" and "passes a warning".

## Open questions

- **For Nathan:** should `react-refresh/only-export-components` fail the gate, or be turned off in the client's config?
  - It guards Fast Refresh only: a file that breaks it reloads in full instead of hot-swapping, in dev.
  - The code suppresses it four times in `dragChrome.tsx`, each with a reason.
  - **The Architect recommends keeping it.** A hit is rare, the fix is a suppression with a reason or a split, and turning it off hides the hint.
- **For the QA Engineer:** `tests/fixtures.ts`'s `// eslint-disable-next-line no-empty-pattern` has no reason, which `.claude/guides/code-comments.md` ("Directive comments") asks for. It's unrelated to the switch, but cheap to fix in passing.

## Handoff

- **For the Architect,** in the same change: `.claude/guides/react-components.md`, the hooks rule.
  - Its second and third sentences ("`react-hooks/exhaustive-deps` only warns, and `npm run check` passes a warning. So an incomplete array gets past the gate…") become: "Lint fails both, so the gate catches an incomplete array; a suppression is the way past it."
  - The rule's **Write:** and **Review:** lines stay. A suppression still needs its reason.

## Amendments
