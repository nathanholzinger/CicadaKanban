// The board drag's gesture layer, for the board's DndContext. The rules live in
// pure modules (popSession.ts, placement.ts, dragStructure.ts, dragBands.ts,
// dragCollision.ts, dragRequest.ts, dragClassification.ts, dragOverlayGeometry.ts,
// descendantsProjection.ts, descendantsSection.ts, itemListOps.ts, forcedStop.ts, lib/hierarchyPlacement.ts); this hook
// owns the clocks, the DOM measurements, and the dnd-kit plumbing, with the hooks
// usePendingGhostGuard.ts, useSnapTween.ts and useLatest.ts:
//
//   - the pointer is tracked with a window listener for the life of any
//     item drag (Card or Stub alike), and every sample runs the pop machine
//     against freshly measured regions (a pop that needs no movement — the
//     cursor resting — fires from a timer);
//   - the machine's state is mirrored into a ref so the closures dnd-kit
//     calls during *its* render can read it: the collision detection (which
//     decides `over`) and the clamp modifier (which clamps the card to its
//     context while locked — passed to both `DndContext` and `DragOverlay`,
//     so `over` and the live side line track the same bounded position the
//     overlay is actually drawn at);
//   - the ghost is an ordinal placement over the list selectors — nothing
//     in `items` is mutated during a drag, so cancel is just clearing it;
//   - a release resolves in-context through `dropAnchorFor`'s own anchor +
//     lean (a column/sub-row), through the gap + depth rule against the
//     session's own live projection (a Descendants section,
//     `releaseDescendants`), or, popped out, through that region's band —
//     and the write goes out with its pending placement attached.
//
// The hold that opens the hierarchy modal (`popSession.ts::advanceModalHold`) is advanced here,
// after the projection it keys on; when it has run its length the modal opens with the cursor
// (`BoardView.tsx::openHierarchyModalAt`), places itself under it, and reports what the cursor
// reads against its rows (`readModalPlacement`), which the projection carries on from.
//
// Position values are never computed here: the request carries relative
// intent and the server's number lands through the write tracker. A column
// dropped on another goes to `onColumnDrop`, which owns the reorder.
//
// A reload the hook asks for (`resyncBoard`) ends a live drag, an item's or a column's, and reports it
// once to `onDragStopped` as a `forcedStop.ts::ForcedStop`, for the cue `BoardView.tsx` holds. A column
// drag has no session: the hook only knows that one is live (`columnDragRef`).

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import {
  PointerSensor,
  useSensor,
  useSensors,
  type Active,
  type CollisionDetection,
  type DragMoveEvent,
  type DragOverEvent,
  type DragStartEvent,
  type DragEndEvent,
  type Modifier,
  type Over,
} from '@dnd-kit/core';
import type { BoardWithDetails, Item } from '../../types';
import { moveItem } from '../../api/items';
import { findNearestAncestor } from '../../lib/hierarchy';
import { carriedBranchOf, type AnchorRelation } from '../../lib/hierarchyPlacement';
import { isColumnData, namedAnchorFor, resolveBoardCollisions, type CollisionSession } from './dragCollision';
import { sendItemMove, toRequest } from './dragRequest';
import {
  clampToCurrentContext,
  overlayShapeFor,
  overlayClampRect,
  reanchorOverlayTransform,
  type OverlayRect,
} from './dragOverlayGeometry';
import { classifyDragTargets, isValidParent } from './dragClassification';
import type { DragClassification } from '../../lib/dragTargets';
import {
  cardListAt,
  descendantsCardIdOf,
  descendantsRegionKey,
  isCardList,
  type CardListRegion,
  type DescendantsRegion,
  type DragRegion,
  type Point,
  type StatusList,
} from './dragRegions';
import {
  cardWidthOf,
  hasDetachedElements,
  hasNewRegionElements,
  measureRegions,
  regionElements,
  resolveDragStructure,
  type DragStructure,
} from './dragStructure';
import type { DragTuning } from './dragTuning';
import type { ArmedStop, ForcedStop, StopCause } from './forcedStop';
import {
  advanceModalHold,
  advancePopSession,
  modalHoldElapsed,
  popDueAt,
  startPopSession,
  type ParentKeyOf,
  type PopSession,
} from './popSession';
import type { ModalReading } from './modalPlacement';
import { placementFor, placementRegion, resolvePlacementOver, type OverlayForm } from './placement';
import { EVERY_LEVEL, descendantsChildrenOf } from './descendantsSection';
import {
  drawnItem,
  drawnWorkphaseId,
  renderedIsStub,
  renderedParentId,
  withPendingParents,
  type Placement,
  type Placements,
} from './itemListOps';
import type { ItemWriteTracker } from './useItemManagement';
import type { DragSession } from './DragSessionContext';
import {
  NO_PROJECTION,
  advanceProjection,
  descendantsReleasePlacement,
  modalHoldTarget,
  pickupSlot,
  reseedProjection,
  sameAnchor,
  sameProjection,
  type ProjectionState,
} from './descendantsProjection';
import { useLatest } from './useLatest';
import { usePendingGhostGuard } from './usePendingGhostGuard';
import { useSnapTween } from './useSnapTween';
import { SHORT_CARD_METRICS } from '../cardMetrics';

// A Stub's drag starts at its *containing Card's* Descendants layer: the
// nearest Free ancestor, whatever the Stub's own depth beneath it. Built on
// `hierarchy.ts::findNearestAncestor` (cycle-safe) rather than a bespoke
// parentId walk, so a corrupted parentId cycle in the data degrades the
// same way it already does everywhere else in the hierarchy math. `tree` is
// the pickup's items with the parents their pending writes leave
// (`withPendingParents`), and Stub status is read as drawn (`renderedIsStub`):
// an ancestor whose attachment is still in flight is already a Stub under its
// new parent, and the Free ancestor it stopped being has no region to start
// in. `null` only if every ancestor up to a dangling/missing parentId is
// itself a Stub, which the depth cap makes unreachable in practice.
function containingCardIdOf(itemId: string, tree: readonly Item[], placements: Placements): string | null {
  const start = tree.find(i => i.id === itemId);
  if (!start) return null;
  return findNearestAncestor(start, tree, n => !renderedIsStub(n, placements))?.id ?? null;
}

export interface BoardDndDeps {
  board: BoardWithDetails | null;
  items: Item[];
  tuning: DragTuning;
  /** The live ordinal placements — read at drag start to stash a re-dragged item's pending marker. */
  placements: Placements;
  previewPlacement: (itemId: string, placement: Placement | null) => void;
  writes: ItemWriteTracker;
  getWorkphaseItems: (workphaseId: string) => Item[];
  getMergedColumnItems: (coveredWorkphaseIds: readonly string[]) => Item[];
  getStatusItems: (status: StatusList) => Item[];
  /** A Descendants region's own "others" list — the parent's other attached children, placement-aware. */
  getAttachedChildren: (parentId: string) => Item[];
  /**
   * A column dropped on another column: the reorder, optimistic and saved
   * (`useColumnManagement.ts::onColumnDrop`), which calls `resync` if the save fails.
   */
  onColumnDrop: (activeId: string, overId: string, resync: () => Promise<void>) => Promise<void>;
  loadBoard: () => Promise<void>;
  /** Told once when a reload the hook asked for ended a live drag, an item's or a column's (`resyncBoard`). */
  onDragStopped: (stop: ForcedStop) => void;
  /** The stop the dev/test panel has armed for the next drag, an item's or a column's, if any. */
  armedStop: ArmedStop | null;
  /** Called as an armed stop fires, so it is spent. */
  disarmStop: () => void;
  /** The element the regions are measured under (the DndContext's wrapper). */
  rootRef: RefObject<HTMLElement | null>;
  /** The Card whose hierarchy modal is open, if any: it is that Card's Descendants layer, drawn whole. */
  hierarchyModalCardId: string | null;
  /** Opens the modal for a hold during a drag, with the cursor where it was: the modal is placed under it. */
  openHierarchyModalAt: (cardId: string, cursor: Point) => void;
  closeHierarchyModal: () => void;
}

// The pop timer's teardown, at module scope taking its ref so the
// pointer-tracking effect's cleanup can call it too: a hook-local function
// would be a dependency `exhaustive-deps` asks that effect to list, while a
// `useRef` result never is.
function clearPopTimer(popTimer: RefObject<ReturnType<typeof setTimeout> | null>) {
  if (popTimer.current !== null) clearTimeout(popTimer.current);
  popTimer.current = null;
}

export function useBoardDnd(deps: BoardDndDeps) {
  const { board } = deps;
  const [session, setSession] = useState<DragSession | null>(null);
  // Whether a column is being dragged. A column drag has no session (no pop machine, no ghost), so this
  // is all the hook holds of it: the state starts the armed stop's timer, and the ref is what
  // `resyncBoard` and `handleDragEnd` read, from closures that outlive their render.
  const [columnDragLive, setColumnDragLive] = useState(false);

  // Mirrors for the closures that run outside React's render of this hook.
  const sessionRef = useRef<DragSession | null>(null);
  const columnDragRef = useRef(false);
  const { setGhost, restorePriorPlacement } = usePendingGhostGuard(sessionRef, deps);
  const regionsRef = useRef<DragRegion[]>([]);
  // The board's structural facts (elements, kinds, parent chains, scroll
  // ancestors, column facts) — resolved once per drag, again after each
  // layer change, and again when a sample finds the DOM changed under it
  // (`sampleRegions`); not on every pointer sample.
  const structureRef = useRef<DragStructure>([]);
  // Every region element present at that resolve, the ones that resolved to
  // nothing included — what `sampleRegions` compares the live DOM against to
  // notice a region that mounted since.
  const structureElementsRef = useRef<ReadonlySet<Element>>(new Set());
  // The Card whose section a Stub's drag started in, null for a Free Card's
  // drag: its Descendants region resolves regardless of `isValidCard`. Set by
  // `beginDragAt`.
  const originCardIdRef = useRef<string | null>(null);
  // Where that Stub sat in the section at pickup, null for a Free Card's drag.
  // The projection seeds from it on every entry into the Stub's own section,
  // a return from the column included, where the Stub is previewed Free and
  // has no row in the section to read it off. Set by `beginDragAt`.
  const ownSlotRef = useRef<{ gap: number; depth: number } | null>(null);
  // The carried copy's form at pickup — a Stub for a Stub's drag, the
  // shortCard for a Free Card's. `clampToContext`'s re-anchor reads it to
  // know whether the *current* form differs from the one the pointer's
  // original offset was measured against. Set by `beginDragAt`.
  const pickupFormRef = useRef<OverlayForm>('short-card');
  // How wide a Stub's drag draws its shortCard: its containing Card's width, read once at
  // pickup (`dragOverlayGeometry.ts::overlayShapeFor`). Null for a Free Card's drag, and for
  // a Card the board doesn't draw. Set by `beginDragAt`.
  const stubDragCardWidthRef = useRef<number | null>(null);
  // The carried copy's rect at pickup: where dnd-kit holds the DragOverlay for
  // the whole drag (fixed at the source's first measured rect, moved only by
  // the modifiers' transform), and the Card's width the pointer's grab is
  // measured against. Taken from the first rect `clampToContext` sees, since
  // `onDragStart` fires before dnd-kit has measured the source. Cleared by
  // `handleDragStart`.
  const pickupRectRef = useRef<OverlayRect>(null);
  // The row `dropAnchorFor` names right now — the one the blue line draws —
  // set from dnd-kit's `onDragMove` and `onDragOver` (`nameAnchorFrom`) and from
  // a component under `DndContext` that reads its state at each render
  // (`syncNamedAnchor`), since this hook isn't rendered under `DndContext` and can't
  // read `useDndContext()` the way a row does. Fed into the pop machine and the
  // projection as plain data.
  const namedAnchorRef = useRef<AnchorRelation | null>(null);
  // The Descendants layer's projection and the seed it's measured from
  // (`descendantsProjection.ts`); `session.projection` mirrors the former.
  const projectionRef = useRef<ProjectionState>(NO_PROJECTION);
  const pointerRef = useRef<Point | null>(null);
  const popTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The latest props, for the pointer/timer callbacks that live across renders.
  const latest = useLatest(deps);
  const { start: startSnap, cancel: cancelSnap, draw: drawSnapped } = useSnapTween(deps.tuning.popSnapMs);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function updateSession(next: DragSession | null) {
    sessionRef.current = next;
    setSession(next);
  }

  function updateColumnDrag(live: boolean) {
    columnDragRef.current = live;
    setColumnDragLive(live);
  }

  // One end of a drag — clear the pop timer, cancel any snap in flight, and
  // clear the session and any live column drag — for `handleDragCancel` and
  // `handleDragEnd`. The pointer-tracking effect's cleanup shares the two
  // clock steps but not the session write: it runs after the session is
  // already null, or on unmount.
  function endSession() {
    clearPopTimer(popTimer);
    cancelSnap();
    // The projection outlives nothing: the next drag seeds its own.
    projectionRef.current = NO_PROJECTION;
    updateSession(null);
    updateColumnDrag(false);
  }

  // `classification` decides which Cards resolve as regions at all (an
  // invalid target — cycle-forming, depth-capped — is never poppable, and
  // here that's simply "never a region," so nothing downstream has to
  // re-check validity; a Stub drag's own containing Card is the exception,
  // whose region always resolves so the drag can return to it). It's a parameter rather than read off the session
  // ref because the very first resolution of a drag (`beginDragAt`) runs
  // before the session exists yet — every call site below already has its
  // own classification in scope regardless.
  //
  // Structural (element ↔ key ↔ kind ↔ parent chain ↔ scroll ancestor ↔
  // column facts) and re-resolved per drag, after each layer change, and
  // whenever `sampleRegions` finds the DOM changed under it (what a layer
  // change's render mounts lands after the layer change's own re-resolve —
  // see `sampleRegions`).
  function resolveStructure(classification: DragClassification): DragStructure {
    const root = latest.current.rootRef.current ?? document;
    const isValidCard = (cardId: string): boolean => isValidParent(classification, cardId);
    structureRef.current = resolveDragStructure(
      root,
      latest.current.board?.columns ?? [],
      isValidCard,
      originCardIdRef.current ?? undefined,
    );
    structureElementsRef.current = new Set(regionElements(root));
    return structureRef.current;
  }

  // The per-sample read: live rects and live card counts, scoped to
  // exactly what the locked layer can use — `scope` is the pop machine's
  // current `contextKey`, so this is the context region itself plus its
  // own children (Board never reads a Descendants region; a locked column
  // never reads another column's).
  //
  // Re-resolves first if the DOM has changed under the structure since the
  // last resolve: a cached element gone (a remount — it would measure as an
  // empty box, so its region would silently drop out), or a region element
  // that wasn't there. A layer change re-resolves synchronously, *before*
  // React renders the new layer, so whatever that render mounts or remounts
  // lands after it: a column's Cards remounted by a render, or the hierarchy
  // modal's list, mounted by the hold that opens it, taking the layer's key
  // from its Card — without this, that layer could never be entered. No
  // session yet means the drag is starting and the structure was resolved a
  // moment ago.
  function sampleRegions(scope: string | null): DragRegion[] {
    const classification = sessionRef.current?.classification;
    const root = latest.current.rootRef.current ?? document;
    const isStale = () =>
      hasDetachedElements(structureRef.current) || hasNewRegionElements(root, structureElementsRef.current);
    if (classification && isStale()) resolveStructure(classification);
    regionsRef.current = measureRegions(structureRef.current, scope);
    return regionsRef.current;
  }

  // Advances the Descendants layer's projection by one sample (see
  // `descendantsProjection.ts`). `previousContextKey` is the context the
  // sample started in, before any of its own transitions (null at pickup):
  // a different one than `pop.contextKey` is a fresh entry into a section.
  function updateDescendantsProjection(
    previousContextKey: string | null,
    pop: PopSession,
    classification: DragClassification,
    modalCardId = latest.current.hierarchyModalCardId,
  ) {
    projectionRef.current = advanceProjection(projectionRef.current, {
      previousContextKey,
      contextKey: pop.contextKey,
      classification,
      originCardId: originCardIdRef.current,
      ownSlot: ownSlotRef.current,
      namedAnchor: namedAnchorRef.current,
      pointerX: pointerRef.current?.x ?? null,
      pointerY: pointerRef.current?.y ?? null,
      getAttachedChildren: latest.current.getAttachedChildren,
      sectionLevels: levelsDrawnAt(pop.contextKey, modalCardId),
    });
  }

  // How many levels the section at `contextKey` draws: every one while it is the hierarchy
  // modal's (`modalCardId` is the Card whose modal is open), the tuning value otherwise.
  function levelsDrawnAt(contextKey: string | null, modalCardId: string | null): number {
    const cardId = descendantsCardIdOf(contextKey);
    return cardId !== null && cardId === modalCardId ? EVERY_LEVEL : latest.current.tuning.sectionLevels;
  }

  // A context's parent, off the structure rather than a measured region: a
  // context clipped out of view has no region in the sample, but its place
  // in the stack doesn't change.
  const parentKeyOf: ParentKeyOf = key => structureRef.current.find(s => s.key === key)?.parentRegionKey ?? null;

  // One step of the pop machine against the current pointer; re-arms the
  // pop timer when the cursor is resting in a pop-eligible band. `modalCardId`: the Card whose
  // hierarchy modal is open, when the caller knows it before a render has told the hook (the
  // modal reporting its placement from the commit that mounted it).
  function evaluatePop(modalCardId = latest.current.hierarchyModalCardId) {
    const current = sessionRef.current;
    const pointer = pointerRef.current;
    if (!current || !pointer) return;
    const { tuning } = latest.current;
    const now = performance.now();
    // One sample of the machine from `from`, against `sampled` regions: every input
    // but those two is the same at each call below, so none can be left out of one.
    const step = (from: PopSession, sampled: DragRegion[]) =>
      advancePopSession(from, pointer, sampled, tuning, SHORT_CARD_METRICS, now, namedAnchorRef.current, parentKeyOf);
    const priorContextKey = current.pop.contextKey;
    let regions = sampleRegions(current.pop.contextKey);
    let pop = step(current.pop, regions);
    // A layer change: the sample above was scoped to the *old* layer, so a
    // hover onto something only visible from the *new* one (a sibling
    // region at Board, a Card inside the column just entered) can't have
    // been seen yet. Re-resolve for the new scope and re-run this same
    // sample against it before anything downstream reads a region —
    // including `popDueAt` below, which would otherwise schedule no
    // further timer at all off a hover that was never actually looked for,
    // stranding a timer-driven transition (no further pointermove ever
    // arrives to self-correct it) the instant it lands.
    //
    // A single re-resolve/re-sample/re-run only ever catches one hop. A
    // yank far enough (a yank out of a Stub's section, say) to clear two
    // thresholds in the same sample cascades `pop.contextKey` through an
    // intermediate layer internally (`advancePopSession` re-evaluates the
    // same sample after each transition) that this `regions` sample was
    // never scoped for — `pop.contextKey` would report the fully-cascaded
    // layer while `regions` stays scoped to an intermediate stop
    // `placementRegion` can't find anything in, silently dropping the ghost
    // (and any release in that window) until the next pointer sample or
    // timer self-corrects it. Looping the resample/rerun until the context
    // truly stabilizes (not just once) catches every hop this same sample is
    // due for; bounded by the layer count so a pathological oscillation
    // can't spin forever. `startSnap` runs once per hop.
    let previousContextKey = current.pop.contextKey;
    for (let hops = 0; pop.contextKey !== previousContextKey && hops < 4; hops++) {
      startSnap();
      resolveStructure(current.classification);
      previousContextKey = pop.contextKey;
      regions = sampleRegions(pop.contextKey);
      pop = step(pop, regions);
    }
    updateDescendantsProjection(priorContextKey, pop, current.classification, modalCardId);
    const { projection } = projectionRef.current;
    const entryPlacementHeld = projectionRef.current.held?.entry === true;
    // The hold that opens the hierarchy modal runs on the projection just read, with the cursor
    // inside the layer. When it has run its whole length the modal opens, and the hold is done.
    pop = advanceModalHold(pop, pop.outsideSince === null ? modalHoldTarget(projection) : null, tuning, now);
    const holdOpensCardId =
      pop.modalHold && modalHoldElapsed(pop.modalHold, tuning, now) ? descendantsCardIdOf(pop.contextKey) : null;
    if (holdOpensCardId) pop = advanceModalHold(pop, null, tuning, now);
    // The projection can change (a fresh gap or depth choice, or only what a
    // release reads of it) on a sample where `pop` itself doesn't — a locked
    // Descendants context has no further child region, so
    // `advancePopSession`'s own "inside" branch keeps returning the same
    // `pop` object once `hover`/`outsideSince` are already both null,
    // exactly the case while the cursor roams choosing a gap and depth.
    if (
      pop !== current.pop ||
      !sameProjection(projection, current.projection) ||
      entryPlacementHeld !== current.entryPlacementHeld
    ) {
      const next = { ...current, pop, projection, entryPlacementHeld };
      updateSession(next);
      setGhost(current.activeItem.id, placementFor(next, regions));
      // Leaving the modal's layer closes it: the drag is out in the Card's column, and the
      // Card's own section under the backdrop is no longer the layer.
      if (modalCardId !== null && pop.contextKey !== descendantsRegionKey(modalCardId)) {
        latest.current.closeHierarchyModal();
      }
    }
    // Placed under the cursor once it has mounted (`readModalPlacement`).
    if (holdOpensCardId) latest.current.openHierarchyModalAt(holdOpensCardId, pointer);
    clearPopTimer(popTimer);
    const due = popDueAt(pop, tuning);
    if (due !== null) popTimer.current = setTimeout(() => evaluateRef.current(), Math.max(0, due - now));
  }
  // The pop timer calls back into the evaluation; a ref so the timeout
  // never holds a stale closure.
  const evaluateRef = useLatest(evaluatePop);

  // Pointer tracking for the life of an item drag — every item drag runs the
  // pop machine, so `pop` is never absent once `session` is.
  const machineActive = session !== null;
  useEffect(() => {
    if (!machineActive) return;
    const onPointerMove = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY };
      evaluateRef.current();
    };
    window.addEventListener('pointermove', onPointerMove);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      clearPopTimer(popTimer);
      cancelSnap();
    };
  }, [machineActive, cancelSnap, evaluateRef]);

  // The dev/test panel's armed stop: the next drag, an item's or a column's, asks for a reload
  // `afterMs` after it starts, down the same path a failed write takes. A drag released first leaves
  // it armed.
  const resyncRef = useLatest(resyncBoard);
  const armedCause = deps.armedStop?.cause ?? null;
  const armedAfterMs = deps.armedStop?.afterMs ?? null;
  const dragLive = machineActive || columnDragLive;
  useEffect(() => {
    if (!dragLive || armedCause === null || armedAfterMs === null) return;
    const timer = setTimeout(() => {
      latest.current.disarmStop();
      resyncRef.current(armedCause);
    }, armedAfterMs);
    return () => clearTimeout(timer);
  }, [dragLive, armedCause, armedAfterMs, latest, resyncRef]);

  // dnd-kit calls this during its own render; it reads the mirrors.
  const collisionDetection = useCallback<CollisionDetection>(args => {
    const current = sessionRef.current;
    let live: CollisionSession | null = null;
    if (current) {
      const { pop } = current;
      const regions = regionsRef.current;
      const hover = pop.hover ? regions.find(r => r.key === pop.hover?.regionKey) : undefined;
      const context = pop.contextKey === null ? undefined : regions.find(r => r.key === pop.contextKey);
      // Locked at a Descendants context, the in-context candidates are every
      // row of the section (a Stub row or an overflow row) inside the
      // region's own rect, the Card's box on the board or the modal's list
      // (any depth: the section is one flat list) — read off the region we
      // already measured, never dnd-kit's `active.data.current`, which can lag
      // a mid-drag remount.
      const descendantsSectionRect = context?.kind === 'descendants' ? context.rect : null;
      const descendantsCardId = context?.kind === 'descendants' ? context.cardId : null;
      live = {
        // A zoom-in candidate (a locked column/sub-row's hover on a Card's
        // Descendants layer) never forces `over` — a mere hover, not yet a
        // pop, must never drive anything a release would act on.
        hoverContainerId: hover && isCardList(hover) ? hover.containerId : null,
        // Descendants has its own branch above instead (a card-list
        // container concept doesn't apply to it).
        context: context && isCardList(context) ? { containerId: context.containerId, rect: context.rect } : null,
        descendantsSectionRect,
        descendantsCardId,
      };
    }
    return resolveBoardCollisions(args, live);
  }, []);

  // The DragOverlay can't leave the context rect
  // (`dragOverlayGeometry.ts::clampToCurrentContext`). A pop swaps the rect
  // for the new context's, and since the cursor is inside it at that moment
  // the card's target is under the cursor — the snap on a pop, tweened over
  // `popSnapMs` from where it was clamped (`useSnapTween`) — and it is
  // bounded there from then on. No context (a drag from Unsorted that
  // hasn't popped yet) passes the transform through.
  //
  // This same modifier is also passed to `DndContext` itself
  // (BoardView.tsx), not only `DragOverlay`: dnd-kit feeds a
  // `DndContext`-level modifier's output into both the collision rect
  // (`over`) and `active.rect.current.translated` (`resolveDropSide`'s
  // input), so without it those two would track the *raw*, unclamped
  // position while only the visible copy is bounded — during the exit
  // clock, `closestCorners` could pick a card a column away from the
  // visible copy, and the live side line could flip to it too. Calling this
  // twice (once for each context) is idempotent for the *clamp*:
  // `clampAxis` clamping an already-clamped value returns it unchanged. The
  // snap tween isn't — both calls read the same tween, so for ≤`popSnapMs`
  // after a pop the second application re-eases an already-eased point and
  // its result is the one that sticks. Cosmetic: the window is ≤150ms by
  // default and the collision rect only diverges from the drawn copy within
  // it, never after.
  //
  // `reanchorOverlayTransform` runs first, before the clamp — the carried
  // copy's own form switch (shortCard -> Stub, at the zoom into a Card's
  // Descendants layer), and a Stub's drag out of the hierarchy modal's wide
  // row, shrink the box out from under dnd-kit's own pointer-glued transform
  // (dnd-kit tracks the *pickup* point, not a fraction of the box, so a box
  // that shrinks leaves the pointer beside it, not on it). Targets the
  // overlay shape's width and `STUB_ROW_HEIGHT_PX` — the same numbers
  // the render side already uses to size the copy — rather than dnd-kit's
  // own `draggingNodeRect`: that measurement's width and height catch up with
  // the switch a few frames late (its ResizeObserver, bound at the
  // DragOverlay's first mount), and its top and left stay where it was first
  // measured. The clamp takes the shape's width for the same reason
  // (`overlayClampRect`).
  // The transform is measured from `pickupRectRef`, where dnd-kit holds the
  // overlay, and never from the source's live rect (`activeNodeRect`): once a
  // Free Card zooms into a section, its row there is the ghost's, which sits
  // elsewhere than the Card did, and a translate measured from the ghost
  // lands the copy that far from the cursor — with the clamp and dnd-kit's
  // collision rect, which are both the overlay's rect plus that translate,
  // displaced the same way. Folding the
  // re-anchor in ahead of `clampToCurrentContext` means the clamp bounds
  // where the copy will *actually* sit post-re-anchor, and the snap tween
  // (already started by the same contextKey change that changes the form)
  // interpolates the whole move — position and re-anchor together — in one
  // motion, exactly like any other pop.
  const clampToContext = useCallback<Modifier>(
    ({ transform, draggingNodeRect, activatorEvent }) => {
      if (!pickupRectRef.current) pickupRectRef.current = draggingNodeRect;
      const pop = sessionRef.current?.pop ?? null;
      const shape = overlayShapeFor(pop, regionsRef.current, stubDragCardWidthRef.current);
      const reanchored = reanchorOverlayTransform(
        transform,
        pickupRectRef.current,
        activatorEvent,
        pointerRef.current,
        pickupFormRef.current,
        shape.form,
        shape.widthPx,
      );
      const clampRect = overlayClampRect(draggingNodeRect, shape);
      return drawSnapped(clampToCurrentContext(reanchored, clampRect, pop, regionsRef.current));
    },
    [drawSnapped],
  );
  // Shared by `DndContext` and `DragOverlay` alike (above) — one array
  // reference so passing it to both doesn't create a new one every render.
  const dragModifiers = useMemo(() => [clampToContext], [clampToContext]);

  // Card lists only: a Descendants release resolves from its projection
  // (`releaseDescendants`), never from the region's rendered items.
  //
  // A call of its own, never merged with the render lists (`BoardColumn.tsx`'s,
  // and the Backlog and Done lists', which `BoardView.tsx` renders through
  // `StatusColumn.tsx`): both read the same selectors (`getMergedColumnItems`,
  // `getWorkphaseItems`, `getStatusItems`), so the release list and the rendered list can't
  // disagree.
  function regionItems(region: CardListRegion): Item[] {
    const { getMergedColumnItems, getWorkphaseItems, getStatusItems } = latest.current;
    if (region.statusList) return getStatusItems(region.statusList);
    return region.kind === 'column'
      ? getMergedColumnItems(region.coveredWorkphaseIds)
      : getWorkphaseItems(region.coveredWorkphaseIds[0]);
  }

  // Where a drag starts, and its session (wiki board-drag-interaction §1). A
  // Stub's drag starts at its containing Card's Descendants layer —
  // deterministic, not hit-tested; a Free Card's in the column or sub-row
  // under the cursor (a hit test), or in none from Unsorted. The rest is the
  // same for both: resolve the structure, start
  // the pop machine there, seed the projection (a Stub's drag enters its own
  // section), and set the ghost from the session's own placement.
  function beginDragAt(start: Omit<DragSession, 'pop' | 'projection' | 'entryPlacementHeld'>) {
    const { containingCardId, classification } = start;
    originCardIdRef.current = containingCardId;
    ownSlotRef.current = containingCardId
      ? pickupSlot(containingCardId, classification.activeId, latest.current.getAttachedChildren)
      : null;
    pickupFormRef.current = containingCardId ? 'stub' : 'short-card';
    stubDragCardWidthRef.current = containingCardId
      ? cardWidthOf(latest.current.rootRef.current ?? document, containingCardId)
      : null;
    resolveStructure(classification);
    const pointer = pointerRef.current;
    const startContextKey = containingCardId
      ? descendantsRegionKey(containingCardId)
      : pointer && (cardListAt(sampleRegions(null), pointer)?.key ?? null);
    const regions = sampleRegions(startContextKey);
    const pop = startPopSession(startContextKey);
    updateDescendantsProjection(null, pop, classification);
    const session: DragSession = {
      ...start,
      pop,
      projection: projectionRef.current.projection,
      entryPlacementHeld: projectionRef.current.held?.entry === true,
    };
    updateSession(session);
    setGhost(session.activeItem.id, placementFor(session, regions));
  }

  function handleDragStart(event: DragStartEvent) {
    const isColumn = isColumnData(event.active.data.current);
    updateColumnDrag(isColumn);
    if (isColumn || !board) return;
    const activeId = String(event.active.id);
    const stored = deps.items.find(i => i.id === activeId);
    if (!stored) return;

    // Reset alongside the other per-drag state, though the next
    // `onDragMove` overwrites it regardless of what a previous drag left.
    namedAnchorRef.current = null;
    pickupRectRef.current = null;

    // Whatever this item's placement was *before* this drag — non-null
    // only for a re-drag of an item whose earlier write is still pending
    // (its marker is sitting right there). Read before the ghost below
    // overwrites it; restored, instead of cleared, if that write is still
    // in flight when this drag ends without writing anything.
    const priorPlacement = deps.placements.get(activeId) ?? null;

    // The drag starts from the item as the board draws it, through the same
    // placement-aware reads the render uses, never from the stored row
    // alone. The two differ only for a re-drag of an item whose earlier
    // write is still in flight (`priorPlacement`), and there the stored row
    // is where it *used* to be: a stale workphase would make "move it back"
    // look like no change (nothing sent, or an anchor-only request the
    // server applies in the new workphase), and a Stub whose detach or
    // attach hadn't landed yet would start in the wrong layer.
    //
    // An item drawn Backlog or Done holds no workphase, and a Free one drawn Done no position, though its
    // row can still carry them: a row migrated to Done keeps its old workphase, and an item a pending write
    // is moving keeps its row's until the answer lands. `drawnItem` reads them as none, so a stale workphase
    // never makes the item a member of a column it isn't in, nor a stale position stand for a slot it doesn't hold.
    const { placements } = deps;
    const activeItem = drawnItem(stored, placements);
    const parentId = renderedParentId(stored, placements);

    // Depths and cycles are counted over the tree as the writes still in
    // flight leave it, not the stored one: an attach pending above this item
    // shifts everything under it a level, and the server will judge any write
    // against that tree. Built once here for the classification and the walk
    // to a Stub's containing Card below. The cap comes off the board response
    // (never hard-coded client-side) so the server's constant governs both
    // enforcement points.
    const tree = withPendingParents(deps.items, placements);
    const classification = classifyDragTargets(activeId, tree, board.itemDepthCap, item =>
      renderedIsStub(item, placements),
    );

    const activator = event.activatorEvent as Partial<PointerEvent>;
    pointerRef.current = { x: activator.clientX ?? 0, y: activator.clientY ?? 0 };

    // What the carried item takes with it, a Card's children as well as a Stub's branch: read from
    // the board's own placement-aware children, as the lists draw them (wiki board-drag-interaction §7.2).
    const branch = carriedBranchOf(activeId, descendantsChildrenOf(deps.getAttachedChildren));

    // `renderedIsStub` reads the item as drawn (above) — never dnd-kit's own
    // `data.role` off the active row, which can lag a mid-drag remount. The role
    // is registered by `dragChrome.tsx::useItemRow` and read only off droppable
    // rows, where the collision filters rely on it.
    if (renderedIsStub(stored, placements)) {
      const containingCardId = containingCardIdOf(activeId, tree, placements);
      if (!containingCardId) return; // malformed data — every ancestor is itself a Stub
      // The drag takes the containing Card's drawn workphase, never the
      // Stub's own stored one. That one can lag the Card's: it follows the
      // Card's once the Card's write has landed
      // (`itemWriteReconciliation.ts::completeItemWrite`), not before. It can
      // also differ from the Card's by design, since an attached item may
      // hold a workphase of its own that a write leaving the Card's as it
      // was doesn't move. The Card's own move can be the write still in
      // flight, so the Card is read as drawn too. Snapshotted onto
      // `activeItem` itself, once, here — every downstream
      // `placementFor`/`toRequest` call in this drag (mid-drag and at release
      // alike) reads `session.activeItem.workphaseId` and gets that value
      // for free.
      const containingCard = deps.items.find(i => i.id === containingCardId);
      beginDragAt({
        activeItem: containingCard
          ? { ...activeItem, workphaseId: drawnWorkphaseId(containingCard, placements) }
          : activeItem,
        classification,
        priorPlacement,
        // Where the drag started: the Stub's own direct parent (not
        // necessarily `containingCardId` — a grandchild's direct parent is
        // another Stub), at its sorted slot. What `placementFor`'s Descendants
        // branch and `isIdentity` compare a release against.
        origin: { parentId, slot: 'existing' },
        containingCardId,
        branch,
      });
      return;
    }

    beginDragAt({
      activeItem,
      classification,
      priorPlacement,
      // Where the drag started: the Card's own list, at the ordinal the
      // sort already gives it. What `isIdentity` compares a release against,
      // at every layer.
      origin: { workphaseId: activeItem.workphaseId ?? undefined, status: activeItem.status, slot: 'existing' },
      containingCardId: null,
      branch,
    });
  }

  // dnd-kit's notice that `active`/`over` changed this frame — one of this hook's
  // two sources for the named anchor (`namedAnchorRef`, above; the other is
  // `syncNamedAnchor`), since it isn't rendered under `DndContext`. Names it exactly as the blue line and
  // the release do (`namedAnchorFor`), then runs the pop machine against it
  // at once: dnd-kit's move events aren't guaranteed to interleave with the
  // raw `pointermove` listener in either order, so waiting for the next one
  // could show the cue a frame late, but never leaves it stale.
  function nameAnchorFrom(event: DragMoveEvent | DragOverEvent) {
    if (isColumnData(event.active.data.current)) return;
    namedAnchorRef.current = namedAnchorFor(event.active, event.over);
    evaluateRef.current();
  }

  // A move event carries the `over` of the render before it: the move that
  // crosses into a new row still names the old one. Alone it leaves the anchor
  // a row behind whenever the pointer stops there, while the section draws
  // the ghost by the new `over`, so the projection (and the hold keyed on it)
  // would read a gap the picture doesn't show.
  function handleDragMove(event: DragMoveEvent) {
    nameAnchorFrom(event);
  }

  // The announcement of the new `over`, which the move event of the same
  // render had one render late. Moves with the pointer still, and a layout
  // change under it, reach the hook through this alone.
  function handleDragOver(event: DragOverEvent) {
    nameAnchorFrom(event);
  }

  // The name taken from dnd-kit's state at a render (`dragChrome.tsx::NamedAnchorSync`), for what
  // neither event announces. `dropAnchorFor` leans on the carried copy's rect, and that rect can
  // change with the pointer still and the same row `over`: the copy changing form on a pop is
  // one (a Stub's height becomes a Card's), and the line, which reads the rect at render, then
  // names the other neighbor. A name left to the events would stay on the old one and hold the
  // zoom clock on a Card the line has left. Names, and runs the pop machine, only when the answer
  // changed.
  function syncNamedAnchor(active: Active, over: Over | null) {
    if (isColumnData(active.data.current)) return;
    const anchor = namedAnchorFor(active, over);
    if (sameAnchor(anchor, namedAnchorRef.current)) return;
    namedAnchorRef.current = anchor;
    evaluateRef.current();
  }

  // The hierarchy modal, opened under the cursor by a hold and now placed, reports what the cursor
  // reads against its rows (`HierarchyModal.tsx`). Opening re-reads the gap and the depth from the
  // cursor, where a zoom into a section doesn't move the ghost (wiki board-drag-interaction §7.3):
  // the projection carries on from them, and the neighbor named in the section, which the modal's
  // rows replaced, is dropped for the next move to name afresh. Called from the commit that
  // mounted the modal, before the hook has seen the modal's Card in its deps, so the modal says
  // which Card it is. The drag may have left the modal's layer since the hold opened it, popping
  // out to the column or into another Card's section: nothing is read then, and the modal closes.
  // The reading carries the point it was read at, which the pointer may have left by now.
  function readModalPlacement(cardId: string, reading: ModalReading) {
    const current = sessionRef.current;
    if (!current) return;
    if (current.pop.contextKey !== descendantsRegionKey(cardId)) {
      latest.current.closeHierarchyModal();
      return;
    }
    projectionRef.current = reseedProjection(projectionRef.current, reading);
    namedAnchorRef.current = null;
    evaluatePop(cardId);
  }

  // Escape / a cancelled gesture: nothing was written, so the ghost is the
  // only thing to undo.
  function handleDragCancel() {
    const current = sessionRef.current;
    endSession();
    if (current) restorePriorPlacement(current);
  }

  // A reload swaps the board for "Loading board…", which unmounts the
  // `DndContext` with no `onDragCancel`. One landing during a *later* drag
  // (a failed or needs-resync write, or a failed column reorder, from the previous one) would orphan
  // that drag's session: the pointer listener and the pop machine would
  // keep running with the button released, and the reassert effect would
  // re-add its ghost into the reloaded board. So every reload this hook asks
  // for ends a live drag first, the way Escape would
  // (wiki board-drag-interaction §10). A drag it ends is reported once, with the cause the
  // caller gives, for the cue that says the board stopped it, and the item's id if it was an item's:
  // a column drag has none. A reload with no drag running reports nothing.
  function resyncBoard(cause: StopCause) {
    const item = sessionRef.current;
    if (item || columnDragRef.current) {
      handleDragCancel();
      latest.current.onDragStopped({ cause, itemId: item?.activeItem.id ?? null });
    }
    return latest.current.loadBoard();
  }

  // A release at the Descendants layer (the gap + depth rule): the last
  // sample's own resolved placement, not `over`'s bare anchor. Over the cap,
  // or at the Stub's own gap and depth, there's nothing to write, the same
  // path as a null placement.
  async function releaseDescendants(session: DragSession, region: DescendantsRegion) {
    const placement = descendantsReleasePlacement(session.projection, region.cardId);
    const targetRows = placement ? latest.current.getAttachedChildren(placement.parentId) : [];
    await commitRelease(session, placement, targetRows);
  }

  // The one release tail, for a Descendants release and `handleDragEnd`'s
  // card-list release alike: `placement` against the target list's
  // other rows becomes the request (`dragRequest.ts::toRequest`, then
  // `sendItemMove`). Nothing to write — a null placement (drawn where it
  // already is, or an over-cap state), or an identity — means the ghost
  // goes and the item is where it was, or, if it had a pending marker from
  // an earlier write still in flight, that comes back instead. The restore
  // sits here with the send so no release path can drop it.
  async function commitRelease(session: DragSession, placement: Placement | null, targetRows: readonly Item[]) {
    const activeId = session.activeItem.id;
    const others = targetRows.filter(i => i.id !== activeId);
    const input = toRequest(session.activeItem, session.origin, placement, others);
    if (!input || !placement) {
      restorePriorPlacement(session);
      return;
    }
    await sendItemMove(moveItem, activeId, input, placement, deps.writes, resyncBoard);
  }

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    const current = sessionRef.current;
    const columnWasLive = columnDragRef.current;
    endSession();

    const activeId = String(active.id);

    if (isColumnData(active.data.current)) {
      if (columnWasLive && over && activeId !== String(over.id)) {
        await deps.onColumnDrop(activeId, String(over.id), () => resyncBoard('write-failed'));
      }
      return;
    }

    if (!current) return;

    // ── Item drop: the ghost's own placement is the request ──
    // No fresh geometry at release — `regionsRef` already holds exactly
    // what the machine's own final state needs, scoped to `current.pop`'s
    // own contextKey/hover by the last sample. `over` only means anything
    // while locked in a column/sub-row/status list or a Descendants layer (the Board-layer
    // band is `placementFor`'s own branch); a bare container hover or
    // a status list's own card both fall back to the same no-anchor slot
    // `placementFor`'s in-context branch already uses mid-drag, so `over`
    // only ever narrows toward a specific anchor, never introduces a new
    // kind of answer. A Stub's drag ends the same way: `origin` is what
    // tells `toRequest` a sibling reorder from a detach from an attach.
    const regions = regionsRef.current;
    const region = placementRegion(current.pop, regions);

    // A Descendants release resolves from the session's projection
    // (`releaseDescendants`), never from `over`: mid-drag the ghost's *list
    // position* is `placementFor`'s static preview; only the release reads
    // the gap + depth the projection chose.
    if (region?.kind === 'descendants') {
      await releaseDescendants(current, region);
      return;
    }

    // No region at all: nothing to place against. `placementFor` answers null, so the item stays
    // where it was and `commitRelease` restores any pending marker.
    if (!region) {
      await commitRelease(current, null, []);
      return;
    }

    // Release always gives a decisive answer while locked in a column/
    // sub-row (`null` is reserved for `placementFor`'s mid-drag calls,
    // where there's genuinely nothing fresh yet to prefer over
    // `priorPlacement`) — over resolving to anything but the column/
    // sub-row's own container is a specific anchor; the container itself,
    // or dnd-kit finding no collision at all, is a bare hover with nothing
    // to anchor beside.
    //
    // The release sends exactly the anchor the blue line names
    // (`namedAnchorFor`), `over` being the dragged card's own row included
    // (`resolveBoardCollisions`: the ghost resting in its own slot). "After
    // the card above" and "before the card below" look the same in this
    // column but can differ in the workflow-wide order when items from
    // other workphases sit between them
    // (wiki board-drag-interaction §2, rule 5), so "stay" would contradict
    // the line. A ghost
    // with no neighbor at all has nothing to anchor to: the bare
    // container's slot (`resolvePlacementOver`).
    const anchor = namedAnchorFor(active, over);
    const placementOver = resolvePlacementOver(region.containerId, over ? String(over.id) : null, anchor);
    await commitRelease(current, placementFor(current, regions, placementOver), regionItems(region));
  }

  // Which form `BoardView.tsx`'s `DragOverlay` draws right now, and how
  // wide — the same `overlayShapeFor` the re-anchor modifier reads, off the
  // same `session`/`regionsRef` pairing. `regionsRef.current` is safe to
  // read at render time here: every call site that changes `session`
  // (`beginDragAt`, `evaluatePop`'s hop loop) samples regions into it first,
  // in the same synchronous pass, so it already reflects this exact
  // `session` by the time React re-renders. The Card's width is set in
  // `beginDragAt`, before the session it belongs to.
  const overlayShape = session ? overlayShapeFor(session.pop, regionsRef.current, stubDragCardWidthRef.current) : null;

  return {
    sensors,
    session,
    collisionDetection,
    dragModifiers,
    overlayForm: overlayShape?.form ?? 'short-card',
    overlayWidthPx: overlayShape?.widthPx ?? null,
    handleDragStart,
    handleDragMove,
    handleDragOver,
    syncNamedAnchor,
    handleDragEnd,
    handleDragCancel,
    readModalPlacement,
  };
}
