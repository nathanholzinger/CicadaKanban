# Gate Run Time

**Type:** tech-debt story, deferred. It changes how `npm run check` runs, not what it checks, so it closes by the gate and its own acceptance, with no audit · **Written:** 2026-11-23 by the Architect, from the [E2E Smoke Suite](../../archive/e2e-smoke-suite.md)'s grooming (Nathan) · **Status:** deferred; scheduled once the gate grows too slow, as the E2E suite did

## Goal

Keep `npm run check`, the gate every stop runs, fast as the suites grow.

## Inbound deferrals

From the E2E Smoke Suite's grooming (2026-11-23). Nathan took the unit loop's quick run, `vitest related`, into that story, and saved this one for when the gate costs too much time.

- **Run `check`'s phases side by side.** The root `package.json`'s `check` runs `typecheck`, `lint`, `format:check` and `test:unit` one after another, and each of those runs its workspaces one after another (server, client, root, contracts, scripts). The Coder timed the whole gate at about 92 s on 2026-11-09, for the E2E run time round table: server tests 23.9 s, client 16.5 s, scripts about 16 s. The phases haven't been timed one by one.
  - **First, time each phase.**
  - **Then run the independent ones at once,** with each phase's output kept readable and the gate failing if any phase fails.
  - **The phases share the same cores,** so the saving is measured, not assumed.

From [Epic 4 Story 5.1's close](../epic-4-stories/story-5-1-close.md) (Nathan, 2026-12-23), by [its code quality audit](../../audits/code-quality-audit-epic-4-story-5-1.md)'s finding numbers, lines as of `66e37eab`. Story 5.1 made `npm run check` a runner, `scripts/check/main.mts`, that runs every stage to its end and takes `-- --accept <stage>=<text>`. These four are its structure, here since this story reworks how `check` runs. None fails today.
- **A part's shell state** (#20). `scripts/check/stages.mts:43` splits a script on `&&` and runs each part in its own shell, so a `cd tools && tsc -p .` or `set FOO=1 && …` part would lose its state. No stage script has one. **Fix:** `expand` refuses a part that starts with `cd`, `set`, `export` or `pushd`, as it refuses an `npm` call it can't follow.
- **The tools' output formats, written again** (#33). `scripts/check/hits.mts:95-98, 106` reads `check:docs`' and `check:e2e-areas`' output by patterns copied from `scripts/check-docs/main.mts:23, 33, 42, 45` and `scripts/e2e-run/check-reachability.mts:39`, and the test fixtures are a third copy. A change of wording makes the stage read as no hit every time: that fails safe, but takes no `--accept`. No test feeds a reader its tool's real output (the audit's note for the Coder). **Fix:** a small format module per tool, with a writer and a pattern, which the tool and the reader both use.
- **The package scripts, read twice** (#34): `stages.test.mts:8` copies `main.mts:15`. **Fix:** one `packageScripts(root)`, exported from `stages.mts`.
- **`args.test.mts:48-56` tests `main.mts`** (#53). **Fix:** move it to a `main.test.mts` when `main.mts` next changes.
- **Level:** repo tooling. **Owner:** the Coder.

## Approach and phases

To be groomed when it's scheduled.

## Code map

- `package.json` (root): `check`, which runs `scripts/check/main.mts`, and the scripts its stages name.
- `scripts/check/`: the runner, its stages (`stages.mts`), its readers of each tool's output (`hits.mts`) and its verdict (`verdict.mts`).

## Amendments

- **2026-12-23:** Received four entries from Epic 4 Story 5.1's close (Nathan): its audit's #20, #33, #34 and #53, on the checker's structure. The Code map names the runner Story 5.1 wrote, which `check` now runs.

## Open questions

## Living-docs handoff
