# Board Drag Gesture — Working Notes

The rules and their reasons are in the wiki's `board-drag-interaction` page (contexts,
popping, drop resolution), its `hierarchy-placement` page (the gap-and-depth rule the
Descendants layer shares with the project sidebar) and its `item-attachment` page (what
attaching and detaching do). This file is the map: read it before changing anything in
this directory, then go to the wiki for the "why". What each module owns in detail is in
its own header.

## The mental model

- **Board → a Column/sub-row (or the Backlog or Done list) → one of its own Cards' Descendants layer**
  is a strict stack, never more than one layer deep from wherever the cursor is. A
  drag starts in exactly one **context**: a Stub's is
  `descendantsRegionKey(containingCardId)`, deterministically; a Free Card's is the
  card list under the cursor at pickup, a column, a sub-row, or the Backlog or Done list (a hit test,
  `useBoardDnd.ts::beginDragAt`), or none from Unsorted. It is either **locked** to it
  (DragOverlay clamped, cursor roaming inside) or **popped out** (cursor left past a
  delay/distance threshold, card follows the cursor at the parent layer). A pop out of a
  Descendants layer lands in the Card's card list (its column or sub-row, or the Backlog or Done
  list), Free, so detaching a Stub is one pop; a pop out of a card list lands at Board.
- **A release always commits the locked layer's own within-action** — never a foreign
  region's — regardless of where the bare cursor rests. Column/sub-row and Descendants
  alike: the drop lands where the ghost is — dnd-kit's sortable shuffle decides its
  slot (the dragged row's own slot is a collision candidate too, as in stock dnd-kit),
  and the dragged copy, above or below the ghost's middle, picks which neighbor names
  it: "after" the row above, "before" the row below
  (`dragCollision.ts::dropAnchorFor`, which every reader — the blue line, the pop
  machine, the release — asks the same way, through `namedAnchorFor`; a bare, non-row
  `over` names no anchor at all). The Backlog list is ordered as any column is. The Done list is the
  exception: it offers no placement by drag (`dragRegions.ts::offersNoPlacement`), so there is no slot to
  choose and its rows never slide (`CardList.tsx`'s no-shuffle strategy), and the
  ghost stays where a release will land it (wiki board-drag-interaction §2, rule 6). Locked there,
  `over` is the list's container alone (`dragCollision.ts::resolveBoardCollisions`), so no row is named
  and no blue line drawn, and the Card a hold zooms into is the one under the cursor
  (`popSession.ts::zoomCandidate`; wiki board-drag-interaction §6.1). A merged column and
  the Backlog and Done lists hold their context over their outer body (`dragRegions.ts::boundedByOuterBody`).
  Descendants: the gap +
  depth rule (wiki hierarchy-placement §1, as wiki board-drag-interaction §7.1 applies it) —
  the named neighbor picks the **gap**, horizontal offset from a seeded depth picks the
  **depth** (`descendantsProjection.ts`,
  `DragSessionContext.ts::DescendantsProjection`). **Every Card has the layer**, a childless
  one included, whose one spot is its only child; the layer is the Card's whole box
  (`KanbanCard.tsx` puts the region on its root, and a zoom-in from the column lands in it
  with no stop at the Card). The seed is where the ghost already
  was, so zooming in never moves it: a Stub's own slot (its slot at pickup, `pickupSlot`,
  kept even while the Stub previews Free in its column and has no row in the section), or the
  Card's last child for an item from outside. The sample that enters the layer still carries
  the column's named neighbor, a Card in the column, so on that sample a neighbor that isn't
  a row of the section names no gap and the seed holds. Release writes the last sample's resolved placement (the
  projection's `resolved` field; `lib/hierarchyPlacement.ts::resolvePlacement` runs per
  sample), and nothing at the Stub's own
  gap and depth; a foreign item's _first_ entry
  into a section takes `region.cardId` as its parent, never `origin`'s own (that's the
  same-section case — a Stub already home there). An over-cap tab state is reachable
  but commits nothing on release, the one exception to "a release always commits"
  (wiki board-drag-interaction §3.2, §7.2). A dragged item, a Card or a Stub,
  takes its attached descendants, its **branch**, with it: no list draws them while it is
  carried, and its copy says how many (`lib/hierarchyPlacement.ts::carriedBranchOf`, held on the session
  as `branch`). So no row of a section is the carried item's descendant, and no neighbor is
  stepped past (`dropAnchorFor`, `modalPlacement.ts::gapAtSlot`); a Free descendant is a Card
  in a column, a real anchor there. A section can draw fewer levels than it holds: below a row at the last
  shown level, an **overflow row** stands for its hidden children. It is a row of the
  section's shuffle, so it can be the named neighbor, and the projection turns that
  into a gap among _all_ the rows (`descendantsProjection.ts::gapForAnchor`) and
  offers no depth past the overflow row's level. Nothing past the projection sees its
  id. An overflow row is not an item: nothing drags from it, and a press on its count goes
  no further, so it doesn't pick up the Card either. A press on the row's indent is the
  Card's, as beside a Stub row (wiki board-drag-interaction §9).
  **The hierarchy modal is that same layer, drawn whole.** While it's open (`HierarchyModalContext.ts::useHierarchyModalStore`,
  which `BoardView.tsx` holds), its list carries the Card's Descendants
  region key and names the Card (`DRAG_PARENT_CARD_ATTR`), since it isn't inside the Card's
  element: `dragStructure.ts` reads the Card's column off the Card's own element
  (`DRAG_CARD_ATTR`). The Card's root gives up the key and its section draws static, so one
  element carries the key and each item registers one row. The drop math draws every level there
  (`useBoardDnd.ts::levelsDrawnAt`, `descendantsSection.ts::EVERY_LEVEL`). Its own `descendantsSectionRect` and Card id bound the
  collision candidates: the modal sits over the board, so another Card's rows can lie inside
  its box. Leaving its box is the usual pop out of Descendants, to the Card's column, and closes
  it; a drag that ends in it, by a release or a cancel, leaves it open. A Stub whose own slot the section doesn't
  draw (picked up in the modal and pulled back out) comes back into the section as an item
  from outside does: the projection's seed is the last gap, `projection.slotHidden`, and
  `placement.ts::placementFor` previews it as the Card's last child. If a hold then opens the
  modal, which draws that slot, setting the Stub down in it writes nothing, as anywhere its own
  slot is drawn: `atOwnSlot` doesn't read `slotHidden`. The list is the layer's
  region and the dialog its bounds (`dragRegions.ts::DRAG_BOUNDS_ATTR`, read into the region's
  `boundsRect`), so a cursor over the header is still in the modal. A click opens it centered,
  and so does a mount with no drag running: whether the cursor places the modal is decided
  once, as it mounts (`HierarchyModal.tsx`), so a board reload that remounts a modal a hold
  opened doesn't leave it at the window's corner. A click on a Stub row, away from its checkbox,
  opens that item's Sheet (`BoardView.tsx` passes `setSelectedItemId`), which draws above the modal
  (`ItemDetailPanel.tsx`'s z-index is above `ModalShell`'s) and leaves it open: while a Sheet is
  open `HierarchyModal`'s `sheetOpen` holds off its Escape, X and backdrop, so one Escape closes
  the Sheet and the next the modal.
  **A hold during a drag opens it under the cursor.** While the ghost sits directly above or
  below an overflow row, at its level (`DescendantsProjection.overflowBeside`, which
  `descendantsProjection.ts::modalHoldTarget` turns into the hold's target, and not in an
  over-cap state), a Card's zoom-in shape runs, a dwell and then a cue
  (`popSession.ts::advanceModalHold`, `PopSession.modalHold`). It is keyed on that gap, depth and side, never on
  the named neighbor, which flips between the row's owner and the overflow row while the gap
  stays. It runs only with the cursor inside the layer, is not a layer change, and the context
  key stays the Card's Descendants. When it has run its length `useBoardDnd.ts::evaluatePop`
  opens the modal with the cursor (`HierarchyModalContext.ts::useHierarchyModalStore`'s `openAt`); the modal places
  itself in a layout effect (`HierarchyModal.tsx`, the pure geometry in `modalPlacement.ts`):
  the spot the ghost held under the cursor, the list scrolled to bring it there, the dialog held
  inside the window, its list scrolled no further than the spot's reaching the list's top, under
  the header. It then reports what the cursor reads against its rows, the gap and the
  depth from the cursor's x against its own indents, and the point it read them at, which
  `useBoardDnd.ts::readModalPlacement` reseeds the projection with
  (`descendantsProjection.ts::reseedProjection`), so a modal that fitted keeps the ghost's spot
  and a shifted one reads where the cursor is. If the drag has left the modal's layer since the
  hold opened it, nothing is read and the modal closes. The reading is
  held while the cursor is where it was read (`descendantsProjection.ts::holdsReading`): the
  modal's layer swap re-clamps the carried copy with the cursor still, and the drag-move event
  that follows names a neighbor against rows still sliding into place, so none named until the
  cursor moves, along either axis, is taken. The carried Stub
  shows the projected depth by indenting an inner box
  (`KanbanCard.tsx::overlayStubIndent`; the look is a placeholder) — never its root, so
  nothing dnd-kit measures changes. The second line of its branch's counts hangs from the
  copy's box in either form, out of the flow (`dragChrome.tsx::CarriedBranchLine`), so the copy
  stays the box the drag measures, a Stub's line steps with the depth, and a shortCard's
  root doesn't clip it (`KanbanCard.tsx` clips the content instead). **Only at Board layer** does the hover **band**
  (top/middle/bottom) decide.
- **Every item row shares one dnd-kit registration:**
  `data: {type: 'item', role: 'card' | 'stub' | 'overflow', parentId?, sectionCardId?}`, never a `type` that
  differs between a Stub's row and a popped-out Card row for the same id — the hazard
  that guards against is `active.data.current` lagging a mid-drag remount as a Stub's
  row unmounts from its Descendants section and remounts as a Card row. Every policy
  decision (`resolveBoardCollisions`, the pop machine) reads the session's own state
  instead — never `role`/`parentId` off the _active_ row, only off a _droppable_ one.
  A Card row, a Stub row and an overflow row all register through `dragChrome.tsx::useItemRow`.
- **The ghost is a `Placement`, never a position** (`itemListOps.ts`). Nothing in
  `items` mutates during a drag. On release the placement becomes the pending marker;
  `dragRequest.ts::toRequest` turns it into the actual API request, and `isIdentity`
  recognizes a no-op (covered-set member dropped back on its own workphase) so nothing
  is sent.
- **Reindex disclosure must be folded in, never merged alone.** Any item-write response
  may carry `reindexed: {id, position}[]`; every write path folds it through
  `itemWriteReconciliation.ts::completeItemWrite` (pairs first, written item last)
  before clearing the placement. Writes of different items aren't ordered, so
  `useItemManagement.ts` numbers every write the board sends (`lib/positionedWrite.ts::positionRecord`)
  and hands the fold `newer`, the rows a later-sent write has set: an older answer leaves their
  positions, a pair and its own row alike. A drag's and an inline create's are numbered as they are
  sent, the Sheet's as its answer lands. The number also goes into the fold, which holds a row's
  status, workphase and tracking to the same rule (`itemWriteReconciliation.ts::completeItemWrite`'s `sent`,
  over the list state's `placedBy`): an older answer leaves the status, workphase and tracking of a written
  row a later-sent write set. A write moves that row alone: an Attached item reads its parent's status on every read, so
  the fold copies nothing onto the written row's descendants.

## Where each concern lives

The drag gesture's pure, unit-tested modules:

- `popSession.ts` — the pop state machine: locked or popped out at each layer, and the
  clocks that move a drag between them, and the hold that opens the hierarchy modal, which
  moves it nowhere. It holds no placement rules.
- `placement.ts` — the ghost's placement at every layer, and which form the carried
  copy draws as.
- `dragRegions.ts` — the regions' vocabulary (Column/sub-row, the Backlog and Done lists, and
  a Card's Descendants layer): their kinds, keys and DOM attributes, what each kind of card list offers
  a drag (`offersNoPlacement`, `boundedByOuterBody`), and hit-testing by containment.
- `dragStructure.ts` — the regions read off the live DOM: their structure (resolved at
  pickup, and again after a layer change or when a remount outdates it) and their live
  rects (measured per sample).
- `dragBands.ts` — the pixel band and reservation math for a card-list region.
- `dragCollision.ts` — row-data typing, collision detection, and naming the anchor a
  drop lands beside.
- `dragRequest.ts` — turning a placement into the API request, and sending it.
- `dragPickup.ts` — where an item's drag starts: the item as the board draws it, its origin, its containing
  Card, its classification and its branch, over the tree the writes still in flight leave.
  `useBoardDnd.ts::handleDragStart` calls it once per pickup.
- `dragClassification.ts` — the board's adapter over `lib/dragTargets.ts::classifyTargets`:
  classifying every item against the carried one, once per drag start, over the tree its
  pending writes leave, with a Stub as the one row that names its parent.
- `descendantsProjection.ts` — the Descendants layer's live gap and depth, placed
  against the whole section whatever levels it draws, and the overflow row the ghost is
  beside.
- `modalPlacement.ts` — where the hierarchy modal opens during a drag and what the cursor
  reads there: the dialog's position and the list's scroll, the gap a row under the cursor
  gives the ghost, and the depth at the cursor's x. Numbers in, numbers out; the modal
  measures the DOM.
- `dragOverlayGeometry.ts` — the DragOverlay's own geometry: its width, its re-anchor
  across a form switch, and its clamp to the current context.
- `itemListOps.ts` — list selectors and ordinal placements over the board's items, and the workphase and
  Tracking choice each item is drawn with.
- `effectiveStatusReaders.ts` — the effective status each item is drawn by, and an item's checkbox, a
  Stub's or a Card's, over each item's status, parent and attachment as drawn.
- `descendantsSection.ts` — a Card's section: its flat rows (`hierarchyRows`), and the rows
  it draws (`sectionEntries`), cut at the last shown level with an overflow row under it,
  without the branch a carried item takes with it. It reads the children `itemListOps.ts`
  gives it, and `itemListOps.ts` never reads it.
- `itemWriteReconciliation.ts` — folding an item write's response into the item state: the
  written row alone, its status, workphase and tracking held to a later-sent write's.
- `forcedStop.ts` — a stopped drag's signal, its wording and the armed stop, and the
  flash's length.
- `dragTuning.ts` — every tunable threshold, band and overlay value, the project
  sidebar's three tier strengths among them, and where they persist.

The hooks and contexts that run it:

- `useBoardDnd.ts` — composes all of the above: clocks, DOM measurement, dnd-kit
  plumbing. A column dropped on another goes to `useColumnManagement.ts::onColumnDrop`,
  which is handed `resyncBoard` to call if the save fails, so that a live drag ends
  before the reload. A drag `resyncBoard` ends, an item's or a column's, is reported once
  to `onDragStopped` (`forcedStop.ts::ForcedStop`: the cause, and the item if it was an
  item's), for the cue `ForcedStopCue.tsx` draws. `BoardView.tsx` holds it
  (`useForcedStop.ts`), above the reload, which unmounts everything below. A column drag
  has no session, so the hook only knows that one is live.
- `useForcedStop.ts` — the cue's lifetime, held by `BoardView.tsx`: the banner's, and the
  flash's, which waits for the stop's reload to draw the board and is let go by the next.
  A stop with no item, a column drag's, has a banner and no flash.
- `ForcedStopContext.ts` — which item a stopped drag was on, for its row to flash.
- `DragSessionContext.ts` — the whole drag's state, read through hooks instead of
  props.
- `DragTuningContext.ts` — the live tuning values, for the components that draw a drag
  cue from them: a Card's zoom-in cue, timed by `cardPopInDelayMs`.
- `HierarchyModalContext.ts` — which Card's hierarchy modal is open, and how to open and
  close it, and the store that holds it (`useHierarchyModalStore`, which `BoardView.tsx` holds).
  `useBoardDnd.ts` also reads which Card's is open, and opens and closes it.
- `usePendingGhostGuard.ts` — keeps the ghost in place while an earlier write is
  still pending.
- `useSnapTween.ts` — the eased snap when a pop moves the carried copy's clamp target.
- `useLatest.ts` — the latest value of a hook's input in a ref, for the callbacks that
  outlive one render.

The board's own state, outside the gesture:

- `useItemManagement.ts` — the item state, the per-item write tracker, the numbering of
  every write across items, and the count of answers applied, which the board's load reads.
- `useBoardManagement.ts`, `useColumnManagement.ts`, `useWorkphaseManagement.ts` —
  board, column and workphase CRUD for `BoardView.tsx`; `useColumnManagement.ts` also
  holds the column-reorder drop.
- `useBoardLoad.ts` — the one loader of the selected board, which every reload calls: it
  reads the selection when it starts, and a load that is not the latest, or whose board is no
  longer selected, applies nothing and ends neither the loading state nor the stop cue. A read
  during which an item answer was applied (`useItemManagement.ts`'s `answersApplied`) is read
  again, as part of the same load, so a snapshot that predates a write never undoes it and the
  stop cue's flash plays once, when the board is finally drawn.
- `EffectiveStatusContext.ts` — the effective status the board draws each item by, and what each item's
  checkbox shows and sets, a Stub's or a Card's, from the statuses it holds (`useEffectiveStatusStore`, which
  `BoardView.tsx` holds around the board and the carried copy). A Stub row's content reads them for the done
  look (`StubRows.tsx::StubBody`), and every box for what it shows (`ItemCheckbox.tsx::ItemCheckbox`).
- `CardExpansionContext.ts` — which Cards' lists of Stubs the user has opened or closed by hand,
  by item id, above the Card remounts and board reloads that would lose a choice held in the Card.
  `BoardView.tsx` holds the store, in memory only.

Outside this directory: `lib/hierarchyPlacement.ts` holds the Descendants layer's gap +
depth rule and the branch a carried item takes with it (`carriedBranchOf`), and
`lib/dragTargets.ts` the classification walk (a target's state and tier), both shared
with the project sidebar; `lib/tracking.ts` the tracking in effect the lists read;
`components/dragChrome.tsx` holds a row's
drag registration, its live drop-side line, and the looks the drag shares (the
active-context outline, the drop line's shape, the tier classes the sidebar draws with,
the carried copy's second line and its wording).

## One way to do each of these

- **Which region the placement is against:** `placement.ts::placementRegion`. The
  mid-drag ghost and the release both read it.
- **What kind a region is:** `dragRegions.ts::isCardList` — a column, sub-row or the Backlog or
  Done list (a flat list of Free items with bands) against anything else. A workphase list names a
  workphase and makes the item Active in it; a status list (`CardListRegion.statusList`, the keys
  `dragRegions.ts::statusRegionKey`) names a status and holds no workphase. Never
  write `kind !== 'descendants'` to mean it.
- **Whether a card list offers a placement:** `dragRegions.ts::offersNoPlacement`, true for the Done list
  alone: no shuffle, one collapsed band, no row named, no anchor, and a zoom keyed on the Card under the
  cursor. The shuffle, the bands, the collision's candidates, the zoom candidate and the placement all
  ask it, never `statusList`, which names the status a drop writes.
- **Whether a card list holds its context over its outer body:** `dragRegions.ts::boundedByOuterBody`, a
  merged column and the Backlog and Done lists. `dragStructure.ts::measureRegions` gives them their `boundsRect`, and
  `dragOverlayGeometry.ts::clampToCurrentContext` leaves their y free. Never write `kind === 'column'` to mean it.
- **Whether a list holds an item:** `itemListOps.ts::listHolds`, over the status and workphase the
  item is drawn with. The selectors, `placement.ts::drawsInList` and `regionListFor`'s member test
  ask it, and Unsorted's "needs attention" badge reads the Unknown-workphase and Active (no workphases)
  lists themselves (`useItemManagement.ts::hasUnknownWorkphaseItems`, `hasNoWorkphaseItems`), never a
  second test over the stored rows.
- **The workphase an item is drawn under, a Quick Card's included:** `itemListOps.ts::renderedWorkphaseId`.
  An item tracked by Quick (`lib/tracking.ts::trackingInEffect`, over its Tracking choice as drawn,
  `itemListOps.ts::renderedTracking`) is drawn under the workflow's first
  workphase, whatever workphase its row holds, so the selectors list it there and a drag counts it as there
  (`drawnWorkphaseId`, which `dragPickup.ts::dragStartFor` reads, its Stubs' drags included). The first
  workphase is passed in (`firstWorkphaseId`, null for a workflow with none, where every Active item is in
  the Active (no workphases) list), from `BoardView.tsx`. Never test `trackingMode` by hand for the
  workphase an item is in, in a list or a drag: only the choice a drop leaves reads it (below).
- **The Tracking choice a drop leaves:** `placement.ts::regionListFor`, beside the status and workphase it
  claims, as `Placement.trackingMode`: `workflow` for an item saved as Quick dropped on a workphase's region
  that doesn't hold the first workphase (the session's `firstWorkphaseId`), and omitted for every other drop.
  The request reads it (`dragRequest.ts::toRequest`): it names a workphase only for an item that lands
  tracked by Workflow, so one saved as Quick that lands in the first workphase's region names none, though the
  placement still draws it in that region's list. The item is drawn with it through `renderedTracking`, its
  pending marker from the release included, and a re-drag starts from it (`itemListOps.ts::drawnItem`), and its
  release keeps the in-flight marker's when it leaves the choice as it was (`useBoardDnd.ts::commitRelease`).
- **An item's effective status as the board draws it:** `effectiveStatusReaders.ts::effectiveStatusReader`,
  the walk in `lib/effectiveStatus.ts` over each item's status, parent and attachment as drawn, so a
  previewed item counts with its preview's status. The carried item counts with the status its pickup drew
  it by wherever its ghost's placement names none, and, at a Card's Descendants layer, with the parent its
  projection resolves to (`effectiveStatusReaders.ts::CarriedItem`). Rows read it through
  `EffectiveStatusContext.ts::useDrawnDone`. Never the wire's `effectiveStatus`, which a parent's later
  write leaves stale (wiki item-attachment §12).
  - **An item's checkbox, a Stub's or a Card's:** `effectiveStatusReaders.ts::itemCheckReader`, over the
    same links, so the box and the done look agree. An item drawn as a Stub reads
    `client/src/lib/effectiveStatus.ts::stubCheckOf`, and one drawn Free reads `cardCheckOf` when it's drawn
    with the Quick choice (`itemListOps.ts::renderedTracking`, the carried item's as its pickup drew it while
    its ghost's placement names none): a Card's box follows the choice, never the tracking in effect, so never
    test `trackingInEffect` for it. Every box reads it through `EffectiveStatusContext.ts::useItemCheck`, and is
    drawn with `ItemCheckbox.tsx::ItemCheckbox`: in every Stub-row render, and on a Card's title line, a live
    full Card's and both shortCard copies' (`asCard`, so a copy draws none for an item drawn as a Stub). A
    click on a live box goes through the one handler, `CardList.tsx::CardListRenderProps`'s `onItemCheck`.
- **Registering an element as a drag region:** `dragRegions.ts::dragRegionProps`,
  spread onto the region's own root element. An element that isn't inside its Card
  (the hierarchy modal's list) passes the Card's id as `parentCardId`. A test
  builds the elements it reads with `client/src/test/dragFixtures.ts::regionEl`.
- **Reading a region key:** `dragRegions.ts::parseRegionKey`, with `descendantsCardIdOf`
  for "is this context a section, and whose", and `CARD_LIST_REGION_SELECTOR` for the
  column/sub-row/status-list DOM query. Never `startsWith`, `slice` or `split` a key by hand.
- **Row data:** written only by `dragCollision.ts::itemRowData`/`columnData`, read
  only through `isItemData`/`isColumnData`/`isCardRow`/`isStubRow`/`isOverflowRow`.
  A section's row is a Stub or an overflow row (`isSectionRow`), and carries the Card whose
  section it is a row of (`sectionCardId`). Never read `data.type` by hand.
- **The anchor a drop names:** `dragCollision.ts::namedAnchorFor`, the one call shape
  the blue line, the pop machine and the release all use.
  - **Which `over` the pop machine names it from:** both of dnd-kit's `onDragMove` and
    `onDragOver` (`useBoardDnd.ts::nameAnchorFrom`). A move event carries the `over` of the
    render before it, so the move that crosses into a new row still names the old one, and
    `onDragOver` is what announces the new one. Read from the move alone, the projection and
    the hold keyed on it part from the shuffle the section draws whenever the pointer stops
    in that move.
  - **And from the live state at each render:** `dragChrome.tsx::NamedAnchorSync`, under
    `DndContext`, hands `useBoardDnd.ts::syncNamedAnchor` the `active` and `over` the line
    reads. `dropAnchorFor` leans on the carried copy's rect, which can change with the
    pointer and the `over` row where they were (the copy changing form on a pop, a Stub's
    height becoming a Card's), and neither event fires for that. Named from the events alone,
    the zoom clock stays on a Card the line has left.
- **What dnd-kit measures once, and from where:**
  - **A droppable is measured as it mounts.** A section's rows mount at the zoom, in the
    render that clears the column's shuffle, so the Card that holds the drag doesn't slide
    (`KanbanCard.tsx` turns its sortable transition off while `lockedHere`). A Card still
    sliding then leaves every row's rect off, and the collision, `over.rect` and the rows'
    own shuffle all read it.
  - **The DragOverlay is held at the source's first rect.** A transform put on the carried
    copy is measured from `useBoardDnd.ts::pickupRectRef`, which `reanchorOverlayTransform`
    takes as its `pickupRect`. Never from `activeNodeRect`, the source's live rect: it moves
    once a Free Card's row becomes the ghost row in a section.
  - **And at the source row's width, unless the drag sets one.** A Stub's row is narrower than a
    Card in its Card's section and far wider in the hierarchy modal, so a Stub's drag draws its
    shortCard at its containing Card's width, read once at pickup
    (`dragStructure.ts::cardWidthOf`, through `dragOverlayGeometry.ts::overlayShapeFor`); the Stub
    form is a row's width in the layer it is in. The re-anchor keeps the pointer on a copy
    narrower than the row it was picked up as, in either form, and the clamp reads the width
    drawn (`overlayClampRect`), never dnd-kit's measured one, which for a tilted shortCard is
    its bounding width.
- **The dragged subtree, out of the placement math:** `dragClassification.ts`'s
  `subtreeIds`, read by the projection's exclusion (`descendantsProjection.ts`). Never
  re-derive it by filtering for cycle-forming states.
- **What a carried item takes with it:** `lib/hierarchyPlacement.ts::carriedBranchOf`, read
  once at pickup (`dragPickup.ts::dragStartFor`) from the board's placement-aware
  children (`descendantsSection.ts::descendantsChildrenOf`) and held on the session as `branch`,
  for a Card's pickup and a Stub's alike. Attached links only, so it is not `subtreeIds`,
  which also holds the Free descendants: those stay drawn where they are, at their tier.
  The project sidebar's pickup walks the same function over its real tree
  (`sidebar/useProjectDragReorder.ts`), where every descendant goes.
  `sectionEntries` leaves its rows out, and any overflow row that stood only for them, so a
  Card's section, the hierarchy modal and the static rows under its backdrop all read the one
  set. The placement math still reads every row (`hierarchyRows`): the branch leaves the
  drawing, not the walk. The copy's second line reads its counts
  (`dragChrome.tsx::carriedBranchLabel`).
- **What a target can be to the carried item, and how strongly its row is drawn:**
  `dragClassification.ts`'s `tiers` (`parent`, `anchor`, `neither`), one per item, from
  the same walk as `states` and at every layer. `DragSessionContext.ts::useDropTargetState`
  exposes it; an overflow row, which is no item, asks `useOverflowTier` for its owner. A row
  draws its tier by opacity on a wrapper around its own content (`dragChrome.tsx`,
  `contentClassName`), never on its root, so the drop line and a Card's section of Stubs keep
  their own strength. The pending pulse sits on the same wrapper, halving its opacity.
  The walk is `lib/dragTargets.ts::classifyTargets`, which the project sidebar's drag
  uses too: what naming a row as the ghost's neighbor does is its `anchorSetsParent`
  (a Stub on the board, every row in the sidebar). A surface passes that, never a copy
  of the walk. The sidebar draws with `dragChrome.tsx`'s tier classes and sets the same
  custom properties from its own tuning values.
- **"Is this a legal parent?":** `dragClassification.ts::isValidParent`. The region
  gate and the over-cap cue both read it, so they can't disagree.
- **The tree a pickup counts over:** `itemListOps.ts::withPendingParents`, each item's
  parent once its pending write lands. A placement's `parentId` when it names one, else
  the stored one, so a pending detach keeps its parent (not `renderedParentId`'s `null`).
  `dragPickup.ts::dragStartFor` builds it once, for `classifyDragTargets` and the walk to a Stub's
  containing Card. Never hand either the stored `items`.
- **A Card's descendants as rows:** `descendantsSection.ts::hierarchyRows`, the one walk. The
  projection drops the dragged subtree from the same list rather than walking again.
- **Where the hierarchy modal opens during a drag:** `modalPlacement.ts`
  (`placeModal`, `centerModal`, `slotForGap`, `gapAtSlot`, `depthAtCursor`). The same
  functions place it and read it, so a modal that fitted reads back the spot it was placed
  for.
- **What the section draws:** `descendantsSection.ts::sectionEntries` over those rows, cut at
  `shownLevels(tuning.sectionLevels)`. The render and the drop math both read the level
  count through `shownLevels`, so they can't disagree about which levels exist. The
  overflow row's id is `overflowRowId(ownerId)`, read back with `overflowOwnerOf`.
- **Reading and writing what persists in the browser:** `lib/browserStorage.ts`
  (`browserStorage`, `readStored`, `writeStored`, `removeStored`), which every site that
  persists calls: `dragTuning.ts`, the sidebar's width, `App.tsx`'s active project and
  `useBoardManagement.ts`'s active board. Guarded, so blocked or full storage never throws
  into a handler or stops the app mounting.
- **The latest value of a prop or callback in a ref:** `useLatest.ts::useLatest`.
- **A surface's Escape:** `components/useEscapeKey.ts::useEscapeKey`, which the Sheet and every
  modal (`ModalShell.tsx`) close by. One document listener for the surface's lifetime, never one
  added again per render: dnd-kit's pointer sensor keeps its own keydown listener on the document
  for a moment after any press on a row, a click included, and a listener re-added while that one
  handles an Escape misses the keypress.
- **Starting and ending a drag:** `useBoardDnd.ts::beginDragAt` starts a Card's drag
  and a Stub's alike, from `dragPickup.ts::dragStartFor`'s item as the board draws it; `useBoardDnd.ts::endSession`
  is the one end.
- **Sending a move:** `dragRequest.ts::sendItemMove`, the one "send, fold in, or
  resync" block, reached through `useBoardDnd.ts::commitRelease`, and for an item's checkbox, a Stub's or a
  Card's, through `useBoardDnd.ts::checkItem`, whose move names only the status. It tells `resync` why
  the board reloads, a failed write or a refresh (`forcedStop.ts::StopCause`).
- **Short-card sizing:** `cardMetrics.ts::SHORT_CARD_METRICS`, the one value the pop
  machine and the band guides both pass to `dragBands.ts`.
- **Which way dependencies run:** `placement.ts` reads the pop machine's session but
  never writes it; `itemWriteReconciliation.ts` and `effectiveStatusReaders.ts` read
  `itemListOps.ts`, never the reverse.

## Testing conventions

- Thresholds/bands are deliberately unlocked, tuned by feel. Automated tests assert
  **reachability and write correctness**, never a timing sequence — timing-dependent
  cases stay manual.
- E2E specs seed drag tuning via `tests/helpers/dragGesture.ts::seedDragTuning`
  (presets `NO_POP`/`POP_OUT_ONLY`/`SUSTAINED`) and read thresholds back from the
  value it returns, never a literal; import region keys from `dragRegions.ts` rather
  than re-spelling `column:`/`subrow:`/`status:`/`descendants:`. Unit tests of the pop machine
  and placement share one board and runner (`client/src/test/popFixtures.ts`:
  `threeColumnBoard`, which also holds column A's two Cards, each a Descendants region;
  `POP_TEST_TUNING`, which pins the values the cases depend on; `POP_TEST_METRICS`;
  `step`, `runPop`, `hoverAt`).
  Use `dragGesture.ts`
  (`pickUp`/`hoverTo`/`release`/`cancel`/`dragTo`/`awaitDragContext`/`awaitPoppedOut`,
  and `awaitModalHold` for the modal hold) — never hand-roll a drag or read `boundingBox()`
  directly for a drop target. What a spec asserts about where something is drawn, such as the
  ghost under the cursor, it reads with `paintedBoxOf`, which includes the shuffle's
  transforms where `boxOf` does not.
- What needs `useBoardDnd`'s live session, such as a reload landing mid-drag, is tested by
  rendering the hook: `useBoardDnd.test.ts` starts a Free Card's drag on a board with no
  columns, which begins in no context, and calls the hook's handlers with the events they
  read. A Stub's drag begins in its containing Card's Descendants context whatever the columns.
  The hook's writes over the board's own item state and write tracker are in
  `useBoardDnd.writes.test.ts`. Both files render the hook through `client/src/test/boardDndHarness.ts`.
  The gesture itself is tested through the pure modules and the E2E specs.
- The board root (`BoardDragRoot.tsx`) carries, for tests: `data-drag-state` (`locked`/`popped-out`),
  `data-drag-context`, `data-drag-band` (the hovered band, Board layer only),
  `data-drag-zoom-candidate`/`data-drag-zoom-phase` (the Card a zoom-in hold is on, as its
  `descendants:` key, and its hold stage), `data-drag-modal-hold` (`"<overflow row owner id>:<dwell|cue>"`, the hold
  that opens the hierarchy modal, absent while none runs), and `data-drag-projection` (`"<gap>:<depth>:<valid>"`, the gap
  counted among all the section's rows, present only while locked at a `descendants:`
  context). Cards/Stubs carry `data-item-id` and
  `data-drop-state`, `data-drop-tier`, `data-pending` while their write is in flight, and
  `data-placement-valid` on the active row while over cap. The live drop line is drawn on
  the row the side highlight names, an overflow row included, and carries `data-drop-side`
  (`before`/`after`). A hold's cue, a Card's zoom-in or an overflow row's modal hold, carries
  `data-drag-cue` on its fill bar, inside the Card or the row it is drawn on. An overflow row carries
  `data-overflow-row` (its owner's id) and no `data-item-id`. A Stub-row title drawn as done, the
  carried copy's included, carries `data-done` (`StubRows.tsx::StubBody`), absent otherwise. Every Stub-row
  render, the ghost, the carried copy and the static rows under the hierarchy modal's backdrop included,
  draws the Stub's checkbox (`ItemCheckbox.tsx::ItemCheckbox`), a checkbox input named `Done: <title>`: `checked`
  when the Stub is drawn as done, `disabled` when it can't be changed. Only a live row's that isn't being
  dragged takes input. A copy's or a static row's is `readonly` and out of the tab order, and a live
  row's that can't be changed is `disabled`. A live full Card drawn with the Quick choice draws its own box,
  the same input named `Done: <title>`, `checked` when the Card is drawn as done, on its title's line. It
  always takes input, and a Card drawn with the Workflow choice draws none. Both shortCard copies draw the same box as
  the Card would where the ghost is, `readonly` and out of the tab order, and none where the drop saves the
  item as Workflow. The hierarchy modal is a
  `role=dialog` named `Hierarchy of <title>`, whose rows carry `data-item-id` (the section's
  rows under it draw with none). The carried copy carries
  `data-drag-overlay` (`dragRegions.ts::DRAG_OVERLAY_ATTR`, which the E2E helper's
  "drag finished" wait counts down) and `data-drag-overlay-form`, its second line, in
  either form, `data-carried-branch`, and a Card that is
  the locked context `data-active-context`. `data-drag-context` is a `column:`, `subrow:`,
  `status:` or `descendants:` key, never a Card's own. A region's element carries
  `data-drag-region` (its key), a card list's also `data-drag-card-count`, and the
  carve-out's zones and dividers `data-carve-zone` and `data-carve-divider`. A Card's root
  is its Descendants region, so it carries `data-drag-region` and, always, `data-drag-card`
  (its id); while its hierarchy modal is open the modal's list carries the region key, and the
  root has `data-drag-card` alone. The no-board state, which draws no toolbar and so no selector,
  carries `data-selected-board-id`, the selected board's id, so a test can tell which board a failed
  load left selected; absent when the workflow has no board to select.
