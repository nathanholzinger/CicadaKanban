// Item state atom + per-item write tracker: the tracker sequences writes so a
// stale response can't clobber a newer one. Writes of different items aren't sequenced, so every write
// the board sends is also numbered across items (`lib/positionedWrite.ts::positionRecord`): an answer that
// lands after a later-sent write's leaves the positions that write set, whether a disclosed pair or its own
// row, and the status, workphase and tracking it set (the number goes into `completeItemWrite`, which keeps that
// record in the list state). Every answer applied, a tracked write's, an inline create's and the Sheet's,
// lands through one fold (`foldAnswer`). The hook counts the answers it applies and the deletes
// (`answersApplied`), which a board read compares before and after it runs (`useBoardLoad.ts`).

import { useCallback, useMemo, useRef, useState } from 'react';
import type { Item } from '../../types';
import type { StatusList } from './dragRegions';
import { createItem, type ItemWriteResponse } from '../../api/items';
import {
  computeChildCounts,
  getAttachedChildrenFrom,
  getMergedColumnItemsFrom,
  getNoWorkphaseItemsFrom,
  getStatusItemsFrom,
  getUnknownWorkphaseItemsFrom,
  getWorkphaseItemsFrom,
  removeItemAndDescendants,
  type Placement,
} from './itemListOps';
import { positionRecord } from '../../lib/positionedWrite';
import { EMPTY_ITEM_LIST_STATE, completeItemWrite, withPlacement } from './itemWriteReconciliation';

// A position write in flight, tracked per item so a stale response can never
// land last (wiki board-drag-interaction §10): `begin` records the
// pending placement and hands back a sequence number; `complete`/`fail` are
// no-ops for any sequence that isn't the item's latest.
export interface ItemWriteTracker {
  begin(itemId: string, pending: Placement | null): number;
  /**
   * Folds the response in (in reconciliation order) unless it's stale — a
   * stale response's own row is always discarded, since the newer write
   * supersedes it. But a reindex it disclosed renumbered *other* rows too,
   * and those are real, committed changes a discarded response must not
   * take with it — `needsResync` says so, for the caller to resync the
   * whole board from rather than silently lose them.
   */
  complete(itemId: string, seq: number, response: ItemWriteResponse): { applied: boolean; needsResync: boolean };
  /** Clears the pending placement so nothing from the guess survives; the caller resyncs. */
  fail(itemId: string, seq: number): void;
  /** Whether this item's latest tracked write is still outstanding — for restoring its pending marker after a re-drag that ends up writing nothing. An older write superseded by a later one doesn't count, whether or not its request has resolved. */
  isPending(itemId: string): boolean;
}

// The pure list operations live in itemListOps.ts; this hook only closes over state, and over
// `firstWorkphaseId`: the workflow's first workphase, where the lists draw an item tracked by Quick, or null
// when it has none (`itemListOps.ts::renderedWorkphaseId`). State is one atom — items, ordinal placements,
// and the inversion log — so a write's reconciliation (pairs → row → clear the placement → tripwire) is a
// single pure reducer step rather than three setStates that could interleave with another response.
export function useItemManagement(
  projectId: string | undefined,
  filterProjectId: string | undefined,
  firstWorkphaseId: string | null,
) {
  const [list, setList] = useState(EMPTY_ITEM_LIST_STATE);
  const { items, placements, inversions } = list;
  // Each item's latest tracked write: its sequence among that item's writes, and the number it was sent with
  // among every write the board sends.
  const writeSeq = useRef(new Map<string, { seq: number; sent: number }>());
  // The writes sent, numbered, and which one last set each item's position.
  const positionWrites = useRef(positionRecord());
  // How many item answers have been applied to the list: a board read that began before one landed may not
  // have the write (`answersApplied`).
  const answerCount = useRef(0);
  // Item ids whose latest tracked write is outstanding — from `begin` until the
  // matching non-stale `complete`/`fail` — backing `isPending`. An older write's
  // request can still be unresolved once the id has left.
  // `placements` alone can't answer this: a live drag's ghost occupies the
  // same slot and would read as "pending" too.
  const inFlight = useRef(new Set<string>());
  // The placement each outstanding write recorded via `begin` — so
  // `complete` can tell "this write's own marker is still there" from
  // "something else (a re-drag's ghost, a different write) now owns this
  // id's placement" and only clear/tripwire in the former case. Keyed the
  // same as `writeSeq`.
  const recordedPlacement = useRef(new Map<string, Placement | null>());

  // A board load replaces the list wholesale and drops every placement —
  // each belonged to the list it was made against. Every other change is a
  // reducer step below.
  const replaceItems = useCallback((next: Item[]) => {
    setList(s => ({ ...s, items: next, placements: new Map() }));
  }, []);

  // The live ghost during a drag: where the carried item is drawn,
  // with no position invented. Null clears it.
  const previewPlacement = useCallback((itemId: string, placement: Placement | null) => {
    setList(s => withPlacement(s, itemId, placement));
  }, []);

  // The one fold for an applied item write's answer: it asks `positionWrites` which rows a write sent after
  // write number `sent` has already set, counts the answer, and folds it in through
  // `itemWriteReconciliation.ts::completeItemWrite`. `recorded` is the pending placement a tracked write
  // recorded at `begin`, and undefined for a write that recorded none. It reads only refs and the setter, so
  // it is the same function for the life of the hook.
  const foldAnswer = useCallback((response: ItemWriteResponse, sent: number, recorded?: Placement | null) => {
    const newer = positionWrites.current.answer(sent, response);
    answerCount.current++;
    setList(s => completeItemWrite(s, response, recorded, newer, sent));
  }, []);

  const writes = useMemo<ItemWriteTracker>(
    () => ({
      begin(itemId, pending) {
        const seq = (writeSeq.current.get(itemId)?.seq ?? 0) + 1;
        writeSeq.current.set(itemId, { seq, sent: positionWrites.current.send() });
        inFlight.current.add(itemId);
        recordedPlacement.current.set(itemId, pending);
        setList(s => withPlacement(s, itemId, pending));
        return seq;
      },
      complete(itemId, seq, response) {
        const latest = writeSeq.current.get(itemId);
        if (latest?.seq !== seq) {
          // The row is discarded — a newer write supersedes it — but a
          // reindex it disclosed renumbered *other* rows too, and those
          // are real, committed changes this response is the only carrier
          // of; losing them along with the stale row would be silently
          // wrong, not merely stale. The caller resyncs instead.
          return { applied: false, needsResync: Boolean(response.reindexed?.length) };
        }
        inFlight.current.delete(itemId);
        const recorded = recordedPlacement.current.get(itemId) ?? null;
        recordedPlacement.current.delete(itemId);
        foldAnswer(response, latest.sent, recorded);
        return { applied: true, needsResync: false };
      },
      fail(itemId, seq) {
        if (writeSeq.current.get(itemId)?.seq !== seq) return;
        inFlight.current.delete(itemId);
        recordedPlacement.current.delete(itemId);
        setList(s => withPlacement(s, itemId, null));
      },
      isPending(itemId) {
        return inFlight.current.has(itemId);
      },
    }),
    [foldAnswer],
  );

  function getWorkphaseItems(workphaseId: string): Item[] {
    return getWorkphaseItemsFrom(items, workphaseId, firstWorkphaseId, filterProjectId, placements);
  }

  function getMergedColumnItems(coveredWorkphaseIds: readonly string[]): Item[] {
    return getMergedColumnItemsFrom(items, coveredWorkphaseIds, firstWorkphaseId, filterProjectId, placements);
  }

  function getStatusItems(status: StatusList): Item[] {
    return getStatusItemsFrom(items, status, filterProjectId, placements);
  }

  function getUnknownWorkphaseItems(workflowWorkphaseIds: readonly string[]): Item[] {
    return getUnknownWorkphaseItemsFrom(items, workflowWorkphaseIds, firstWorkphaseId, filterProjectId, placements);
  }

  function getNoWorkphaseItems(workflowWorkphaseIds: readonly string[]): Item[] {
    return getNoWorkphaseItemsFrom(items, workflowWorkphaseIds, firstWorkphaseId, filterProjectId, placements);
  }

  // Whether Unsorted's Unknown-workphase list, or its Active (no workphases) list, holds anything, whatever
  // project the board is filtered to: the parts of the "needs attention" badge that read the live items, as
  // the API's `needsAttention` counts every project's (wiki boards-columns-unsorted §10).
  function hasUnknownWorkphaseItems(workflowWorkphaseIds: readonly string[]): boolean {
    return (
      getUnknownWorkphaseItemsFrom(items, workflowWorkphaseIds, firstWorkphaseId, undefined, placements).length > 0
    );
  }

  function hasNoWorkphaseItems(workflowWorkphaseIds: readonly string[]): boolean {
    return getNoWorkphaseItemsFrom(items, workflowWorkphaseIds, firstWorkphaseId, undefined, placements).length > 0;
  }

  function getAttachedChildren(parentId: string): Item[] {
    return getAttachedChildrenFrom(items, parentId, placements);
  }

  // An inline create is numbered as it is sent, as a drag's write is, and records no placement. Made Quick, it
  // names Active and Quick and no workphase, since naming one with Quick is refused: it shows in the first
  // workphase's column (wiki item-attachment §14).
  async function handleCreateItem(workphaseId: string, title: string, type: string | null, quick: boolean) {
    try {
      const sent = positionWrites.current.send();
      const filing = quick ? { status: 'active' as const, trackingMode: 'quick' as const } : { workphaseId };
      const newItem = await createItem({ type: type ?? undefined, title, projectId, ...filing });
      foldAnswer(newItem, sent);
    } catch (err) {
      console.error('Failed to create item:', err);
    }
  }

  // The Sheet sends its own writes and passes only the answer up, so its answers are numbered as they land:
  // each is the latest write there is, so no later-sent write has set a row it carries, and an answer for a
  // drag or an inline create that lands after it leaves the positions it set. That holds while the board
  // sends nothing between a Sheet write and its answer, which the Sheet's covering the board makes so; a drag
  // finished in the moment after the Sheet closes could still be numbered after a write that went out before
  // it. It also holds only while the Sheet has no other write out: each section disables at most its own
  // control (a child's Attached toggle disables none), so two writes can be out at once, and their answers
  // can land in reverse.
  function foldSheetAnswer(response: ItemWriteResponse) {
    foldAnswer(response, positionWrites.current.send());
  }

  function handleItemUpdated(updated: ItemWriteResponse) {
    foldSheetAnswer(updated);
  }

  function handleItemDeleted(id: string) {
    answerCount.current++;
    setList(s => ({ ...s, items: removeItemAndDescendants(s.items, id) }));
  }

  function handleChildCreated(item: ItemWriteResponse) {
    foldSheetAnswer(item);
  }

  const childCounts = computeChildCounts(items, placements);

  // How many item answers have been applied, which a board read compares before and after it runs
  // (`useBoardLoad.ts`). It reads a ref, so it is the same function for the life of the hook.
  const answersApplied = useCallback(() => answerCount.current, []);

  return {
    items,
    placements,
    inversions,
    replaceItems,
    answersApplied,
    previewPlacement,
    writes,
    childCounts,
    getWorkphaseItems,
    getMergedColumnItems,
    getStatusItems,
    getUnknownWorkphaseItems,
    getNoWorkphaseItems,
    hasUnknownWorkphaseItems,
    hasNoWorkphaseItems,
    getAttachedChildren,
    handleCreateItem,
    handleItemUpdated,
    handleItemDeleted,
    handleChildCreated,
  };
}
