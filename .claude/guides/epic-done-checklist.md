# Epic Definition of Done

Apply this checklist before marking an epic ✅ in the MVP roadmap. Per-story work is closed by `.claude/guides/story-done-checklist.md`; this list covers what only makes sense for the epic as a whole.

The sections run in the order the work happens: stories, then the test-plan pass, then the audit. Item by item, though, it's a closing gate you consult after the fact. Check items off in whatever order is convenient.

## Stories and living docs
- [ ] Every story in the epic has closed through the story-done checklist, and its plan is in `docs/archive/`.
- [ ] The wiki pages this epic touched have no `**Planned:**` marker left on a passage the epic built.
- [ ] Root `AGENTS.md` and the directory `AGENTS.md` files reflect the epic's architecture and conventions (`.claude/guides/documentation-standards.md`).

## Tests
- [ ] **The end-of-epic test-plan pass.** The Test Planner re-reads each feature the epic touched against the finished wiki, adds, revises or deletes cases, and regroups suites where the story-by-story passes split them awkwardly (`docs/test-plans/README.md`).
  - It's the Test Planner's one long session, so it keeps a resume packet in the epic's close-out. The packet is rewritten after each feature, replacing the last, so a usage cut loses one feature and a fresh session continues from the packet alone. It holds the features done and left; the cases added, revised and deleted, with any old → new IDs; the open questions; and the next feature.
- [ ] If that pass moved cases between suites, the QA Engineer re-titles their tests with the new IDs before the coverage review runs, and the Coder may take the Vitest ones. Otherwise the review reports false gaps.
- [ ] **One coverage review** after that (`.claude/guides/test-coverage-workflow.md`). The QA Engineer spawns a fresh Test Reviewer for it, and the Reconciler saves the review in `docs/audits/` and writes the statuses it settles. Its quality-flagged mappings and candidate cases have Nathan's triage rulings, and each deferral has landed in a home that names it (`.claude/guides/deferral.md`).
- [ ] Every test-plan case in the features the epic touched is `Automated` or `Manual`, except `Planned` cases, and `Open` cases routed by ID to a later story whose plan or roadmap entry names them. None is `Pending PO`.
- [ ] A code coverage goal of 80%+ has been attempted. It's a holistic sanity check, separate from the hard per-file thresholds in `server/vitest.config.ts`, and deliberately not a blanket rule: some code is legitimately awkward to test. But we should know *why* if we don't meet 80%.
- [ ] Every skipped test has a `// Skipped:` comment saying its state, and a hardening story names its case (`.claude/guides/deferral.md`, "Skipping a test").
- [ ] `npm run check` passes, and so does `npm run test:e2e`.

## Code Quality
- [ ] **The epic-wide audit has run and is closed out** (`.claude/guides/audit-workflow.md`). Run it after the Tests section settles, so its Fix Now changes are protected by real regression coverage.
- [ ] `npm audit fix` run in `server/` and `client/`; any remaining findings documented. Known and accepted: moderate findings in `server/` from drizzle-kit's bundled esbuild dev server, which is dev tooling with no production exposure. Revisit on the next drizzle-kit major upgrade.

## Cleanup
- [ ] Each endpoint the epic added has an authored Bruno request. `brunoRequests.test.ts` holds the existing requests to the contract, but doesn't ask for new ones.
- [ ] Every TODO comment from this epic is resolved or turned into a tracked item.

## Versioning
- [ ] Git tag created: `git tag -a epic-N-complete -m "Epic N: <name> complete"`
<!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
- [ ] The epic is marked ✅ in `docs/planning/mvp-roadmap.md`.
