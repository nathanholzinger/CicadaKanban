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

## Approach and phases

To be groomed when it's scheduled.

## Code map

- `package.json` (root): `check` and the scripts it chains.

## Amendments

## Open questions

## Living-docs handoff
