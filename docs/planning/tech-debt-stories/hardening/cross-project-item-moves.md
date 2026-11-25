# Cross-Project Item Moves

**Type:** hardening story. Its fix changes what the board shows after a write, so it closes by the full story-done checklist, audit included · **Written:** 2026-11-19, from the [Epic 3.5 merge audit](../../../archive/code-quality-audit-epic-3-5-merge.md), finding #1, which Nathan deferred here · **Status:** deferred; not scheduled

## Goal

Keep the client's items in step with the server after a write that moves an item into another project.

## Inbound deferrals

From the Epic 3.5 merge audit, finding #1, word for word.

### 1. A cross-project response leaves descendant projects stale in the client

**Locations:** `client/src/components/workflow/itemWriteReconciliation.ts:103-138`, `:169-181`; server cascade at `server/src/lib/itemHierarchy.ts:415-425`; consumer at `client/src/components/item-detail/ParentSection.tsx:18-20`.

The server changes the entire subtree's `projectId`, including detached descendants, but returns only the written row. `completeItemWrite` upserts that row and mirrors the attached-only workphase cascade. It never mirrors the project cascade. This happens with one successful answer and an unchanged workphase; no reversed response order is needed.

**Scenario:** project A owns workflow W and project B inherits W. On A's workflow board, attach X under Y in B. X has attached child D and detached child E. SQLite correctly holds X/D/E in B; the board collection holds X in B but D/E in A. A fresh Sheet read of D says B, while its parent candidates come from the stale board collection and omit sibling E. Project-filtered selectors over that collection also use the wrong project for detached descendants.

**Verification:** the orchestrator executed the actual pure reconciliation modules and `makeItem` fixture in memory, supplying a successful Attached X response with `positionScope: 'attached-siblings'`. Output was `{target:'B', X:'B', D:'A', E:'A'}`. The server's all-descendant cascade and consuming project filter were traced separately. No application database was opened.

**Fix:** reconcile the authoritative project change over all loaded descendants using the existing hierarchy walk, or refresh the authoritative item collection after that cross-project write. Keep the project cascade distinct from the attached-only workphase cascade. Preserve the frozen position/workphase currency rules; an approach requiring a change to those rules goes to Nathan under MVP Deferrals.

**Wiki bucket:** breaks an in-force rule, wiki item-attachment §9, applied by wiki board-drag-interaction §6. The missing project cascade is distinct from the frozen policy deciding which out-of-order answer wins position/workphase.

## Approach and phases

To be groomed when it's scheduled.