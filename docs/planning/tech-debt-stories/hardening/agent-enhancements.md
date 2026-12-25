# Agent Enhancements

**Type:** hardening story. A fix that changes what the agents modal sends, or what an agent stores, closes by the full story-done checklist, audit included · **Written:** 2026-11-22 by the Architect, from the API contract compatibility follow-ups' audit (Nathan) · **Status:** deferred; not scheduled

## Goal

Improve how agents are registered and edited: the agents modal, and what an agent's fields hold. Each item here was found while other work was open and judged worth doing later rather than then.

## Inbound deferrals

From the [API contract compatibility follow-ups' audit](../../../archive/code-quality-audit-api-contract-compatibility-follow-ups.md) (2026-11-22), whose request R2 Nathan deferred here.

- **W4: emptying an agent's repo path or notes doesn't clear it.** `client/src/components/AgentsModal.tsx`'s `handleUpdate` copies `handleCreate`'s payload, sending `repoPath: …trim() || undefined` and the same for `notes`. `undefined` is left out of the JSON, and `server/src/routes/agents.ts` keeps the stored value for a field left out, though the contract says an empty one clears it. A user who empties the repo path or notes and saves keeps the old value. **For the PO:** whether emptying either field in the modal clears it. The wiki and the test plans say nothing about it. If it does, the fix is to send `''` for an emptied field on an edit (the route stores `''` as null), with a client test.
- **W16: the agent surface list is written three times in the modal, keyed by `string`.** `AgentsModal.tsx`'s two surface maps and its options. A surface the server adds would pass every gate and leave the modal unable to offer it. Type both maps `Record<Agent['surface'], string>` and render the options from the map. It rides along with W4, in the same file.

From Epic 4's close (Nathan, 2026-12-25).

- **Count the agent UI in client coverage again.** Nathan exempted `client/src/components/item-detail/AgentSection.tsx` (51% of its lines covered then) and `client/src/components/AgentsModal.tsx` (8%) from client coverage, on `client/vite.config.ts`'s `test.coverage.exclude`, until the agent feature is more fully built out. **When it is:** take both, or what replaces them, off that list, and give their logic Vitest tests. W4's fix in `AgentsModal.tsx` above is one such piece of logic. The rule for exempt files is open in [Unit Test Hardening](unit-test-hardening.md). **Owner:** Coder.

Related, held elsewhere: [API Request Hardening](api-request-hardening.md) holds OQ14 (an agent-only item edit logs "Assigned to unassigned") and OQ18 (an agent's edit stores an empty name, project or surface).

## Approach and phases

To be groomed when it's scheduled.

## Code map

- `client/src/components/AgentsModal.tsx`: W4's edit payload and W16's surface maps.
- `server/src/routes/agents.ts`: how an edit stores a field left out or empty (W4).
- `client/vite.config.ts`: `test.coverage.exclude`, which the agent UI comes off once it's built out.

## Amendments

- 2026-12-25 — The agent UI's coverage exemption, from Epic 4's close (Architect)

## Open questions

- **For the PO:** W4, whether emptying an agent's repo path or notes in the modal clears it.

## Living-docs handoff
