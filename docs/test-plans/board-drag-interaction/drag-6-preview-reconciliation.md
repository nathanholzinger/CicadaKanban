# DRAG-6 — Optimistic preview, reconciliation, and failure

**Next ID:** DRAG-6.45

The generic client rules (the ordinal preview, pending isn't `null`, the reconciliation order, the tie-break) are in [`../item-positioning/part-2-anchor-resolution.md`](../item-positioning/part-2-anchor-resolution.md) and [`../item-positioning/part-5a-client-reconciliation.md`](../item-positioning/part-5a-client-reconciliation.md). This suite holds what the board adds: applying the placement on release, the pending marker, showing a response that disagrees with the preview as the server saved it, sequencing responses for the same or different items, and resyncing on failure. A placement can carry a `parentId` (an attach), and every rule here applies to it unchanged.

| ID | Case | Priority | Status |
|---|---|---|---|
| DRAG-6.1 | The board shows the drop's placement at the moment of release, before the request is sent, with no position invented | P0 | Automated |
| DRAG-6.2 | The previewed item is marked pending; its `position` is left alone, and isn't `null` | P0 | Automated |
| DRAG-6.4 | A response that orders the item differently from its preview is shown as the server saved it | P1 | Automated |
| DRAG-6.5 | Re-dragging a pending item: responses are sequenced per item, so a stale one can't land last | P0 | Automated |
| DRAG-6.6 | A failed drop resyncs the board from the server; the guess is never kept | P0 | Automated |
| DRAG-6.7 | A stale response carrying reindex pairs triggers a resync, not a guess | P1 | Automated |
| DRAG-6.8 | Cancelling a re-drag restores the still-pending marker rather than clearing it | P1 | Automated |
| DRAG-6.9 | A response landing mid-drag of the same item doesn't leave the ghost missing | P1 | Automated |
| DRAG-6.10 | "Where its kept position falls" never means "no position": an item with none previews last | P1 | Automated |
| DRAG-6.12 | An item whose kept position isn't comparable in the list it enters previews last | P1 | Automated |
| DRAG-6.13 | Re-dragging a pending item starts its ghost where the board shows it, not at its stored position | P1 | Automated |
| DRAG-6.15 | A reload that lands mid-drag stops the drag, and nothing is written | P1 | Open |
| DRAG-6.16 | A forced stop shows its cause in a banner that stays across the reload | P1 | Open |
| DRAG-6.18 | A click leaves the cue up; starting the next drag clears it | P1 | Automated |
| DRAG-6.19 | The cue expires at its configured lifetime without restarting on reload | P1 | Automated |
| DRAG-6.20 | The stopped-item flash targets the row the reloaded board draws | P1 | Automated |
| DRAG-6.21 | A hidden stopped item is not revealed for its flash | P1 | Automated |
| DRAG-6.22 | Cancels, no-write releases and resyncs without a live drag show no stop cue | P1 | Open |
| DRAG-6.23 | Pending state is independent of the row's tier and ghost state | P1 | Open |
| DRAG-6.24 | Pending state belongs to each row independently and never to the drop line | P1 | Open |
| DRAG-6.25 | A reload stops a column drag without saving its interrupted reorder | P1 | Automated |
| DRAG-6.26 | A stopped column drag shows a cause-specific banner and no flash | P1 | Automated |
| DRAG-6.27 | The flash window starts with the reloaded board and ends independently of the banner | P1 | Open |
| DRAG-6.28 | A stopped item brought into view flashes only for the window's remaining time | P1 | Automated |
| DRAG-6.29 | Answers for different items preserve positions set by the later write | P0 | Automated |
| DRAG-6.30 | The forced-stop banner fades and its active item flash has two amber pulses | P1 | Manual |
| DRAG-6.31 | A pending row pulses from its own configured strength without pulsing nested rows or the line | P1 | Manual |
| DRAG-6.33 | A done list previews an incoming item first, as the newest completion | P1 | Automated |
| DRAG-6.34 | The Backlog column previews an incoming item by its band: first, last, at its kept position, or last with none | P1 | Automated |
| DRAG-6.35 | A click on a Stub's box is previewed from the click, before the request is sent, and the Stub keeps its place | P1 | Automated |
| DRAG-6.36 | A second click before the answer sends a second write, and the first answer can't be applied last | P0 | Automated |
| DRAG-6.37 | A refused check resyncs the board, silently when no drag is running | P0 | Automated |
| DRAG-6.38 | A refused check whose answer lands mid-drag stops the drag, with the failed write's cue | P1 | Automated |
| DRAG-6.39 | A click on a Card's box is previewed from the click, before the request is sent, with the Card where the write lands it | P1 | Automated |
| DRAG-6.40 | A second click on a Card's box before the answer sends a second write, and the first answer can't be applied last | P0 | Automated |
| DRAG-6.41 | A refused check of a Card's box resyncs the board, silently when no drag is running | P0 | Automated |
| DRAG-6.42 | A refused check of a Card's box whose answer lands mid-drag stops the drag, with the failed write's cue | P1 | Automated |
| DRAG-6.43 | A click on a Card's box while an earlier write of the Card is in flight keeps what that write does | P1 | Automated |
| DRAG-6.44 | A pending Card is drawn with the Tracking choice its drop leaves from the release, and a re-drag before the answer starts from it | P1 | Automated |

---

## DRAG-6.1 — The board shows the drop's placement at the moment of release, before the request is sent, with no position invented

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki item-positioning §7.1

*Given* a drop that resolves to `{anchorId: A, side: after}` in a column rendering `A, C, E`, *when* the user releases, *then*, before the request leaves the client, the dragged item `X` renders at index 1 (`A, X, C, E`), the ghost's index, and no `position` value is assigned to it to get there ([TC-2.27](../item-positioning/part-2-anchor-resolution.md)). The placement the board shows is the relation the request carries (a workphase, and first, last, where the kept position falls, or an anchor and side), so the picture before and after the response is the same. The board never shows its pre-drop order after the release. *And given* the same column, *when* the user releases in its top band, *then* the request is `before A` ([TC-7.1](../item-positioning/part-7-board-placement-intents.md)), and the placement the board shows is that same anchor and side, not a bare first slot: `X` renders first, and once the response is applied the list still reads `X, A, C, E`. A bottom-band release is the same, as `after E` ([TC-7.2](../item-positioning/part-7-board-placement-intents.md)), and the list reads `A, C, E, X`.

**Automation test:** `tests/ui/drag-preview-reconciliation.spec.ts`, `client/src/components/workflow/itemWriteReconciliation.test.ts`

## DRAG-6.2 — The previewed item is marked pending; its `position` is left alone, and isn't `null`

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* the preview of [DRAG-6.1](drag-6-preview-reconciliation.md), *when* the board's state is inspected while the write is in flight, *then* `X` carries the pending marker, `X.position` equals its value before the drop, and `X.position` isn't `null` ([TC-2.30](../item-positioning/part-2-anchor-resolution.md)). Nothing in the item itself changes until the response. *When* another item's response re-sorts the list in that window, *then* `X` doesn't jump to the top of the column.

**Automation test:** `tests/ui/drag-preview-reconciliation.spec.ts`, `client/src/components/workflow/itemWriteReconciliation.test.ts`

## DRAG-6.4 — A response that orders the item differently from its preview is shown as the server saved it

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki item-positioning §5a

*Given* a column rendering `A, C, E`, and `X` released after `A`, so the board previews `A, X, C, E` ([DRAG-6.1](drag-6-preview-reconciliation.md)), *when* the response gives `X` a position that sorts it after `E`, which a correct response never does ([TC-2.28](../item-positioning/part-2-anchor-resolution.md)), *then* as soon as the response is applied the list reads `A, C, E, X`, with `X` unmarked and `X.position` the response's. The board shows the order the server saved, without a reload: it doesn't keep `X` at its previewed slot, and doesn't adjust any item's position to match the preview. A difference like this means the client and the server disagreed about what the drop meant.

**Automation test:** `client/src/components/workflow/itemWriteReconciliation.test.ts`

## DRAG-6.5 — Re-dragging a pending item: responses are sequenced per item, so a stale one can't land last

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `X` dropped once (write 1 in flight) and straight away dragged and dropped again at a different slot (write 2 in flight), *when* the responses arrive in either order, including write 2's before write 1's, *then* `X` ends in write 2's result (its position and its slot), and write 1's response, if it arrives later, is not applied over it: its row for `X` is discarded. A stale response that also carries reindex pairs is [DRAG-6.7](drag-6-preview-reconciliation.md).

**Automation test:** `tests/ui/drag-preview-reconciliation.spec.ts`

## DRAG-6.6 — A failed drop resyncs the board from the server; the guess is never kept

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* a previewed drop whose write the server rejects, *when* the rejection arrives, *then* the board drops the previewed placement and resyncs its items from the server. The previewed order isn't kept, and no value from the preview survives ([ATT-3.13](../item-attachment/att-3-reparent-placement-atomicity.md)). A rejection should be nearly unreachable, since an invalid target is never poppable ([DRAG-1.7](drag-1-contexts-and-popping.md), [DRAG-1.8](drag-1-contexts-and-popping.md)); one arriving at all means the board's and the API's checks have drifted apart ([ATT-4.15](../item-attachment/att-4-legal-parent-depth-cap.md)).

**Automation test:** `tests/ui/drag-preview-reconciliation.spec.ts`

## DRAG-6.7 — A stale response carrying reindex pairs triggers a resync, not a guess

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* the two writes of [DRAG-6.5](drag-6-preview-reconciliation.md), where write 1's response arrives after write 2's and carries reindex pairs, *when* the stale response is received, *then* its row for `X` is discarded, **and** the board resyncs from the server instead of applying the pairs: the client doesn't guess whether they are still current after write 2. After the resync, the board matches the server, every reindexed item included. *And given* a stale response with no reindex pairs, *then* discarding its row is all that happens; no resync is needed.

**Automation test:** `tests/ui/drag-preview-reconciliation.spec.ts`

## DRAG-6.8 — Cancelling a re-drag restores the still-pending marker rather than clearing it

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `X` dropped at slot `s1` (write 1 in flight, `X` shown pending at `s1`), *when* `X` is picked up again and the drag is cancelled, or released where nothing is written ([DRAG-1.9](drag-1-contexts-and-popping.md), [DRAG-3.12](drag-3-card-column-bands.md)), while write 1 is still in flight, *then* `X` is shown pending at `s1` again: the earlier placement is restored, not cleared, so the board never shows `X` at its old slot while a write that moves it is outstanding. *And given* write 1 had already landed before the cancel, *then* there is nothing to restore: `X` sits at its saved position, with no marker.

**Automation test:** `tests/ui/drag-preview-reconciliation.spec.ts`

## DRAG-6.9 — A response landing mid-drag of the same item doesn't leave the ghost missing

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `X` pending from write 1, and being dragged again with its ghost at the drag's current placement, *when* write 1's response lands mid-drag, *then* the response is reconciled as usual ([TC-5a.1](../item-positioning/part-5a-client-reconciliation.md), [DRAG-6.5](drag-6-preview-reconciliation.md)), **and** the ghost is back at the drag's current placement as soon as the board has applied the response, without waiting for any further cursor movement. The drag carries on, and its release commits against the reconciled board.

**Automation test:** `tests/ui/drag-preview-reconciliation.spec.ts`

## DRAG-6.10 — "Where its kept position falls" never means "no position": an item with none previews last

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* Card `X` with `position` `null` (a reopened done item, or an item getting its first workphase), *when* it is previewed with the "keep its position" placement (a middle-band release, [DRAG-3.3](drag-3-card-column-bands.md)), *then* the ghost, and the pending marker after release, sit at the **end** of the receiving list, not the top, matching the append fallback the write resolves to ([TC-2.24](../item-positioning/part-2-anchor-resolution.md), [TC-6.17](../item-positioning/part-6-active-done-split.md)).

**Automation test:** `client/src/components/workflow/placement.test.ts`, `client/src/components/workflow/itemListOps.test.ts`

## DRAG-6.12 — An item whose kept position isn't comparable in the list it enters previews last

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* Stub `X`, whose position is numbered among its attached siblings, popped out to its Card's column so that it arrives Free in the column's workflow-wide list, *when* no card's hover has displaced it, *then* its ghost rests **last** in the list, matching the append fallback a detach without an anchor resolves to. *When* the cursor moves over the list, *then* hovering displaces the ghost from there exactly as for any Card ([DRAG-1.2](drag-1-contexts-and-popping.md)).

**Automation test:** `client/src/components/workflow/placement.test.ts`

## DRAG-6.13 — Re-dragging a pending item starts its ghost where the board shows it, not at its stored position

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki board-drag-interaction §2

*Given* `X` dropped at slot `s1` and shown pending there (write 1 in flight), while its stored `position` still places it at its old slot `s0`, *when* `X` is picked up again, *then* its ghost starts at `s1`, where the board shows it, and resting there opens no gap elsewhere ([DRAG-1.22](drag-1-contexts-and-popping.md)). At no point in the re-drag does the ghost appear at `s0`: the board never shows the pre-drop order while a write that moves `X` is outstanding.

**Automation test:** `client/src/components/workflow/placement.test.ts`

## DRAG-6.15 — A reload that lands mid-drag stops the drag, and nothing is written

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §10, wiki boards-columns-unsorted §7

*Given* the user is dragging item `X`, *when* the board reloads from the server mid-drag because another item's earlier drop failed ([DRAG-6.6](drag-6-preview-reconciliation.md)), because a stale response carries reindex pairs ([DRAG-6.7](drag-6-preview-reconciliation.md)), because a column reorder released just before this pickup failed, or because a checkbox write, a Stub's or a Card's, clicked just before this pickup, is refused ([DRAG-6.38](drag-6-preview-reconciliation.md), [DRAG-6.42](drag-6-preview-reconciliation.md)), *then* the drag ends at once: no carried copy or ghost is left, and `X` renders wherever the reloaded board has it, which is where the server has it. Nothing is written for `X`, and releasing the pointer afterwards sends no request. This holds in a column/sub-row, a Card's descendants section, and the hierarchy modal. These are the four resyncs that can land while an item drag is held; reloads requiring a click, such as a board switch or a workphase or column edit, are not additional mid-drag scenarios. A column drag stopped by the same resyncs is [DRAG-6.25](drag-6-preview-reconciliation.md)'s.

**Automation test:** —

## DRAG-6.16 — A forced stop shows its cause in a banner that stays across the reload

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §10

*Given* item `X` is being dragged when any of the four resyncs in [DRAG-6.15](drag-6-preview-reconciliation.md) stops it, *when* the stop occurs, *then* a banner appears along the window's top edge with the explanation for its cause:

- after an earlier item move, column save or checkbox write, a Stub's or a Card's, failed: “Your last move didn’t save, so the board reloaded. Nothing moved.”;
- after a stale response carrying reindex pairs triggers a refresh: “The board refreshed, which stopped your drag. Nothing moved.”

The same cause-specific explanation is visible over “Loading board…” and remains on the reloaded board, without being cleared or replaced by the other cause's explanation during either transition. This holds for an item dragged in a column/sub-row, in a Card's descendants section, or in the hierarchy modal. The cause is the write or response that forced the resync, not a failure of the interrupted drag to save: that drag writes nothing ([DRAG-6.15](drag-6-preview-reconciliation.md)).

**Automation test:** —

## DRAG-6.18 — A click leaves the cue up; starting the next drag clears it

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* a forced-stop banner is showing, the board has reloaded, and the cue's lifetime has not expired, *when* the user clicks the banner or elsewhere on the board without starting a drag, *then* the banner remains, with the same explanation. *When* the user starts the next drag before that lifetime expires, *then* the explanation disappears at pickup, rather than remaining over the new gesture. This holds when the next drag starts during the fully visible part of the cue or during its fade.

**Automation test:** `tests/ui/drag-forced-stop.spec.ts`

## DRAG-6.19 — The cue expires at its configured lifetime without restarting on reload

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* a forced-stop cue with a positive configured lifetime `T`, *when* no new drag starts, *then* the banner remains present until `T` expires and is absent at expiry. Completing the board reload does not restart its lifetime. The same lifecycle holds for both cause explanations in [DRAG-6.16](drag-6-preview-reconciliation.md).

This case asserts lifetime and presence using `T` as a parameter, without fixing milliseconds. The banner's full-strength appearance and final-quarter fade are checked in [DRAG-6.30](drag-6-preview-reconciliation.md).

**Automation test:** `tests/ui/drag-forced-stop.spec.ts`

## DRAG-6.20 — The stopped-item flash targets the row the reloaded board draws

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `X` is the item being dragged when a resync stops the drag, and the reloaded board draws `X`, *when* the board appears at its server-saved state, *then* the drawn row for `X` has the stopped-item flash state and no row of another item receives it. This holds when `X` is a Free Card, a Stub in an expanded descendants section, or a row in an open hierarchy modal. If the reload moved `X` relative to the interrupted drag's pickup, that state belongs to its reloaded place. The item whose earlier failed write or stale response caused the resync is not substituted for `X`. Assigning the state changes neither item's saved placement.

The state's window is [DRAG-6.27](drag-6-preview-reconciliation.md)'s; its two painted amber pulses are [DRAG-6.30](drag-6-preview-reconciliation.md)'s.

**Automation test:** `tests/ui/drag-forced-stop.spec.ts`

## DRAG-6.21 — A hidden stopped item is not revealed for its flash

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `X` is stopped mid-drag, *when* the reloaded board does not draw `X` because it lies inside a collapsed descendants section, past an overflow row, or in a closed hierarchy modal, *then* while `X` remains hidden there is no flash for it and no substitute item flashes. The section stays collapsed, the overflow row does not open the hidden subtree, the modal stays closed, and neither the board nor a list scrolls to reveal `X`. The forced-stop banner still gives the explanation in [DRAG-6.16](drag-6-preview-reconciliation.md). A user bringing `X` into view is [DRAG-6.28](drag-6-preview-reconciliation.md)'s.

**Automation test:** `tests/ui/drag-forced-stop.spec.ts`

## DRAG-6.22 — Cancels, no-write releases and resyncs without a live drag show no stop cue

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §10

*Given* no forced-stop cue is showing, *when* any of the following happens, *then* no forced-stop banner appears, and no item receives the forced-stop flash:

- the user ends an item drag with Escape or another cancel;
- the user releases where the drag writes nothing, such as nowhere or a Stub's original gap and depth;
- an earlier failed item drop, failed column reorder, refused checkbox write, a Stub's or a Card's ([DRAG-6.37](drag-6-preview-reconciliation.md), [DRAG-6.41](drag-6-preview-reconciliation.md)), or stale response resyncs the board with no drag running, including when the preceding drag has already been released or cancelled.

An item drag interrupted by an earlier failed column save is different: it shows the failed-write explanation in [DRAG-6.16](drag-6-preview-reconciliation.md).

**Automation test:** —

## DRAG-6.23 — Pending state is independent of the row's tier and ghost state

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §10, wiki board-drag-interaction §4.1

*Given* row `X` has a write in flight, *when* it has no drag target tier, *then* it is marked pending. *When* another item is dragged and `X` is assigned Full, Mid or Low, *then* `X` remains pending independently of that tier. *When* pending `X` is picked up again, *then* its ghost retains the pending state while having ghost state rather than a target tier. *When* the response is applied and the write's marker clears, *then* `X` is no longer pending; any pickup tier belonging to the current drag still applies.

The painted pulse at each strength is [DRAG-6.31](drag-6-preview-reconciliation.md)'s.

**Automation test:** —

## DRAG-6.24 — Pending state belongs to each row independently and never to the drop line

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §10, wiki board-drag-interaction §4.1, wiki hierarchy-placement §7

*Given* pending Card `P` with attached Stub `S` whose own write is not in flight, *when* their states are read, *then* `P` alone is marked pending and `S` is not. `S` retains its own target tier, if a drag assigned one. *Given* instead `S` alone has a write in flight, *then* `S` is pending and `P` is not. If both have writes in flight, each has its own pending state; applying one answer clears only that row's marker while the other write is still pending. A drop line naming a pending row never acquires pending state, including beside a Mid Card or Stub.

The painted pulses, their independent strengths and the unpulsed line are [DRAG-6.31](drag-6-preview-reconciliation.md)'s.

**Automation test:** —

## DRAG-6.25 — A reload stops a column drag without saving its interrupted reorder

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki boards-columns-unsorted §7

*Given* a board whose server-saved column order is `A, C, E`, with `E` currently being dragged toward the first slot, *when* a reload lands because an earlier item drop failed, a stale response carries reindex pairs, a column reorder released just before this drag failed, or a Stub's checkbox write clicked just before this drag is refused ([DRAG-6.38](drag-6-preview-reconciliation.md)), *then* the column drag ends at once and the board shows the server-saved order `A, C, E`. The interrupted drag sends no reorder request, including when the pointer is subsequently released. No item is moved by ending this drag. Its banner and lack of a flash are [DRAG-6.26](drag-6-preview-reconciliation.md)'s.

**Automation test:** `tests/ui/drag-forced-stop.spec.ts`, `tests/ui/stub-checkbox-writes.spec.ts`

## DRAG-6.26 — A stopped column drag shows a cause-specific banner and no flash

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* a column is being dragged when any of the four resyncs in [DRAG-6.25](drag-6-preview-reconciliation.md) stops it, *when* the stop occurs, *then* the banner appears over loading and the reloaded board. An earlier failed item drop, column reorder or Stub checkbox write says “Your last move didn’t save, so the board reloaded. Nothing moved.”; a stale response's refresh says “The board refreshed, which stopped your drag. Nothing moved.” A click leaves it present; the next drag clears it. Otherwise it remains until configured lifetime `T` expires, without restarting when the reload finishes. Neither the stopped column nor any item receives stopped-item flash state.

The banner's full-strength appearance and final-quarter fade are checked in [DRAG-6.30](drag-6-preview-reconciliation.md).

**Automation test:** `tests/ui/drag-forced-stop.spec.ts`, `tests/ui/stub-checkbox-writes.spec.ts`

## DRAG-6.27 — The flash window starts with the reloaded board and ends independently of the banner

**Priority:** P1 · **Status:** Open · **Rule:** wiki board-drag-interaction §10

*Given* a live item drag stopped by any of the four resyncs in [DRAG-6.15](drag-6-preview-reconciliation.md), with flash-window length `F`, *when* its reload takes longer than `F`, *then* loading spends none of the window. When the reloaded board first draws the stopped item at time `t0`, its stopped-item flash state has the full window until `t0 + F`. At `t0 + F` that state ends even if the banner remains. The target row is [DRAG-6.20](drag-6-preview-reconciliation.md)'s; the painted pulses are [DRAG-6.30](drag-6-preview-reconciliation.md)'s.

*Starting again, when* a new drag starts or another reload starts before `t0 + F`, *then* the flash ends at that start. The other reload, with no new stop behind it, draws no flash, even if it draws the same item or finishes before `t0 + F`. Ending the new drag, redrawing the row or keeping the banner visible does not replay the old flash. The window is measured from the board drawing, even when the stopped item is hidden ([DRAG-6.28](drag-6-preview-reconciliation.md)), and is not the banner's lifetime.

**Automation test:** —

## DRAG-6.28 — A stopped item brought into view flashes only for the window's remaining time

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* the reloaded board is drawn at time `t0` with stopped item `X` inside a collapsed descendants section and flash-window length `F`, *when* the user opens the section at `t0 + d`, where `0 < d < F`, *then* `X` flashes at its saved place only until `t0 + F`, for the remaining `F - d`; mounting it does not start a fresh window. No other item flashes and opening the section changes no saved placement. *Starting again, when* the section is first opened at or after `t0 + F`, *then* `X` is drawn without the flash, even if the stop banner is still visible. The same boundary holds for a stopped item brought into view from behind overflow or in a previously closed hierarchy modal. No section, overflow or modal is opened automatically ([DRAG-6.21](drag-6-preview-reconciliation.md)).

**Automation test:** `tests/ui/drag-forced-stop.spec.ts`

## DRAG-6.29 — Answers for different items preserve positions set by the later write

**Priority:** P0 · **Status:** Automated · **Rule:** wiki positioning §7, wiki positioning §8, wiki board-drag-interaction §10

*Given* active Free items `X = 1`, `Y = 998` and `Z = 999` in one workflow, with the board showing all three in a position-ordered column, *when* these two moves are sent and saved in this order, with their answers held:

- move `X` after `Z`, returning `X = 3` and disclosing `Y = 1`, `Z = 2`, `X = 3`;
- move `Y` after `X`, returning `Y = 4` without a reindex;

*then*, when `Y`'s answer is applied first and `X`'s older answer arrives second, `Y` keeps `4`. The applicable values `Z = 2` and `X = 3` still take effect, and the final board order is `Z, X, Y`, matching the server. It never applies the older pair `Y = 1` over the newer `4`.

*Given* instead the same initial values, *when* the server first saves `X` between `Y` and `Z`, returning `X = 998.5` without a reindex, then saves `Y` after `Z`, returning `Y = 3` and disclosing `X = 1`, `Z = 2`, `Y = 3`, *then* applying the second answer before the first leaves `X = 1`, `Z = 2`, `Y = 3`, in order `X, Z, Y`. The older written-row value `X = 998.5` never replaces the newer disclosed `1`.

Answering either pair in its saved order ends in the same respective positions and order. Where currency cannot be established, a fresh read may supply the saved result instead; the older answer still never restores a superseded position. These fixtures specify the successful responses, not a fixed reindex threshold. The rule covers the board's position-bearing answers from drags, inline creates and Sheet writes, rather than only re-drags of one item.

**Automation test:** `client/src/components/workflow/useItemManagement.test.ts`

## DRAG-6.30 — The forced-stop banner fades and its active item flash has two amber pulses

**Priority:** P1 · **Status:** Manual · **Rule:** wiki board-drag-interaction §10

*Given* a forced-stop banner with positive configured lifetime `T`, and an item drawn from the start of its stopped-item flash window, *when* a person watches the cue at the current configured values with no new drag or reload interrupting it, *then* the banner has full strength for the first three quarters of `T` and fades during the last quarter. The active item flash is two amber pulses within its configured window. The painted transition reads as a temporary indication rather than a permanent change to the row.

The banner's appearance follows this pattern for either cause explanation, after an item drag or a column drag is stopped. A column stop has no item flash state ([DRAG-6.26](drag-6-preview-reconciliation.md)). Banner text, placement, presence and lifetime, and the flash's target row and active window, are the other forced-stop cases' assertions; this case checks the painting of the states they establish. It fixes neither milliseconds nor the final cue design.

**Automation test:** none — manual: a person judges the banner's painted full-strength/fade transition and the flash's two amber pulses at the current configured values; target, presence, lifetime and window are separate assertions.

## DRAG-6.31 — A pending row pulses from its own configured strength without pulsing nested rows or the line

**Priority:** P1 · **Status:** Manual · **Rule:** wiki board-drag-interaction §10, wiki board-drag-interaction §4.1, wiki hierarchy-placement §7

*Given* a pending row at normal strength or at an assigned Full, Mid or Low tier, and a re-dragged pending item's ghost, with positive current configured strengths, *when* a person watches each pending representation, *then* its pulse runs from its own strength to half of it: normal/Full from 1 to 0.5, Mid from `overlayAnchorOpacity` to half that value, Low from `overlayNeitherOpacity` to half that value, and the ghost from `overlayGhostOpacity` to half that value. A dim row dims further on each beat rather than brightening toward one fixed endpoint.

A pending Card pulses only its own content. A Stub without pending state keeps its own steady strength; a pending Stub pulses on its own. When parent and child are both pending, each pulses relative to its own strength, without multiplying the parent's pulse into the child's. The drop line keeps full strength and does not pulse, including beside a pending Mid Card or Stub. When pending state clears, that row's pulse ends while any current tier strength remains. Pending-state ownership is [DRAG-6.23](drag-6-preview-reconciliation.md)'s and [DRAG-6.24](drag-6-preview-reconciliation.md)'s. No animation duration or final styling is prescribed.

**Automation test:** none — manual: a person checks the painted pulse endpoints and isolation of nested content and the drop line at the current configured values; pending and tier states are separate assertions.

## DRAG-6.33 — A done list previews an incoming item first, as the newest completion

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki item-positioning §6

*Given* a Done column rendering `D2, D1`, newest completion first, and Card `X` with no `completedAt` yet, *when* `X` is released into the Done column ([DRAG-3.41](drag-3-card-column-bands.md)), *then* the preview and the pending marker place `X` **first**, before `D2`, since a missing `completedAt` sorts first, matching the server's stamp on the write. *When* the response lands with `completedAt` set, *then* `X` stays where it was previewed.

**Automation test:** `client/src/components/workflow/itemListOps.test.ts`, `client/src/components/workflow/placement.test.ts`

## DRAG-6.34 — The Backlog column previews an incoming item by its band: first, last, at its kept position, or last with none

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki board-drag-interaction §5, wiki item-positioning §7.4, wiki item-positioning §7.5

*Given* a Backlog column rendering `B1` (`1.0`) and `B2` (`3.0`), Free Active Card `X` at position `2.0` in a workphase column, and Free Done Card `D` with no position, *when* `X` is released in the Backlog column's top band, *then* the preview and the pending marker place `X` first, before `B1`. *When* it is released in the bottom band, *then* they place it last, after `B2`. *When* it is released in the middle band, *then* they place it between `B1` and `B2`, where its kept position falls. *When* `D` is released in the middle band, *then* they place `D` after `B2`, last, matching the append fallback the write resolves to ([DRAG-6.10](drag-6-preview-reconciliation.md)). In each, the response leaves the item where it was previewed. Popped into the column, the item previews in the ghost's slot ([DRAG-3.39](drag-3-card-column-bands.md)).

**Automation test:** `tests/ui/drag-backlog-list.spec.ts`

## DRAG-6.35 — A click on a Stub's box is previewed from the click, before the request is sent, and the Stub keeps its place

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki item-attachment §12

*Given* Card `A`, Active in a workphase column, with attached Stubs `S`, then `T`, and `S1` attached to `S`, each with own status `active`, *when* `S`'s box is clicked, *then*, before the request leaves the client, `S`'s box is checked and `S` is drawn as done, and `S1`'s box is checked, can't be changed, and `S1` is drawn as done. `A`'s list still reads `S`, `S1`, `T`. `S` carries the pending marker until its answer is applied, and then doesn't. Once the answer is applied, the board draws the same boxes, looks and order.

**Automation test:** `tests/ui/stub-checkbox-writes.spec.ts`

## DRAG-6.36 — A second click before the answer sends a second write, and the first answer can't be applied last

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `S` of [DRAG-6.35](drag-6-preview-reconciliation.md), *when* its box is clicked (write 1, setting `done`), and clicked again before write 1's answer lands (write 2, setting `active`), *then* two writes are sent, in that order, and from the second click `S`'s box is unchecked and `S` is drawn plain. *When* both are saved in the order sent and their answers arrive in either order, write 2's before write 1's included, *then* `S` ends unchecked and plain, with own status `active` on the server, and write 1's answer, if it arrives later, isn't applied over write 2's: from write 2's answer on, `S` is never drawn checked.

**Automation test:** `tests/ui/stub-checkbox-writes.spec.ts`

## DRAG-6.37 — A refused check resyncs the board, silently when no drag is running

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `S` of [DRAG-6.35](drag-6-preview-reconciliation.md), with no drag running, *when* `S`'s box is clicked and the server refuses the write, *then* the board resyncs from the server, and nothing from the preview is kept: `S`'s box is unchecked and `S` is drawn plain, and `S1`'s box is unchecked and can be changed, as stored. No forced-stop banner shows, and no item flashes ([DRAG-6.22](drag-6-preview-reconciliation.md)).

**Automation test:** `tests/ui/stub-checkbox-writes.spec.ts`

## DRAG-6.38 — A refused check whose answer lands mid-drag stops the drag, with the failed write's cue

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* a Stub's box clicked, and before the server's refusal lands the user starts dragging item `X`, *when* the refusal lands, *then* the drag ends at once: no carried copy or ghost is left, `X` renders wherever the reloaded board has it, and nothing is written for `X`, releasing the pointer afterwards included. A banner along the window's top edge reads “Your last move didn’t save, so the board reloaded. Nothing moved.”, over “Loading board…” and on the reloaded board, and `X` gets the stopped-item flash ([DRAG-6.20](drag-6-preview-reconciliation.md)). *Given* instead a column drag running when the refusal lands, *then* it ends at once, showing the server-saved column order, sends no reorder request, and shows the same banner, with no flash ([DRAG-6.26](drag-6-preview-reconciliation.md)).

**Automation test:** `tests/ui/stub-checkbox-writes.spec.ts`

## DRAG-6.39 — A click on a Card's box is previewed from the click, before the request is sent, with the Card where the write lands it

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki item-attachment §12, wiki item-positioning §2.1, wiki item-positioning §6

*Given* merged column `A`, covering a workflow's first workphase `Todo` and `Doing`, rendering `T1` (`Todo`), `Q` and `D1` (`Doing`), where `Q` is a Free Active item saved as Quick, with no workphase, with attached Stubs `Q1`, whose own status is `active`, and `Q2`, `done`; and the Done column listing Free Done item `D`, *when* `Q`'s box is clicked, *then*, before the request leaves the client, `Q`'s box is checked and its Card is first in the Done column, before `D`, and `A` reads `T1`, `D1`. `Q1`'s box is checked and can't be changed, and `Q1` is drawn as done. `Q2`'s box is checked. `Q` carries the pending marker until its answer is applied, and then doesn't. Once the answer is applied, the board draws the same boxes, looks and order. *When* `Q`'s box is then clicked again, *then*, before the request leaves the client, `Q`'s box is unchecked and its Card is last in `A`, which reads `T1`, `D1`, `Q`. `Q1`'s box is unchecked and can be changed, `Q1` is drawn plain, and `Q2`'s box is still checked. `Q` is pending until that answer is applied, and once it is, `Q` is still last in `A`, where the server's append puts it. The pending pulse is [DRAG-6.31](drag-6-preview-reconciliation.md)'s, and the done look itself is open.

**Automation test:** `tests/ui/card-checkbox-writes.spec.ts`

## DRAG-6.40 — A second click on a Card's box before the answer sends a second write, and the first answer can't be applied last

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `Q` of [DRAG-6.39](drag-6-preview-reconciliation.md), in `A`, *when* its box is clicked (write 1, setting `done`), and clicked again before write 1's answer lands (write 2, setting `active`), *then* two writes are sent, in that order, and from the second click `Q`'s box is unchecked and its Card is last in `A`. *When* both are saved in the order sent and their answers arrive in either order, write 2's before write 1's included, *then* `Q` ends unchecked and last in `A`, with status `active` on the server, and write 1's answer, if it arrives later, isn't applied over write 2's: from write 2's answer on, `Q` is never drawn checked or in the Done column.

**Automation test:** `tests/ui/card-checkbox-writes.spec.ts`

## DRAG-6.41 — A refused check of a Card's box resyncs the board, silently when no drag is running

**Priority:** P0 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* `Q` of [DRAG-6.39](drag-6-preview-reconciliation.md), in `A`, with no drag running, *when* `Q`'s box is clicked and the server refuses the write, *then* the board resyncs from the server, and nothing from the preview is kept: `Q`'s box is unchecked and its Card is in `A` where it's stored, between `T1` and `D1`, and `Q1`'s box is unchecked and can be changed. No forced-stop banner shows, and no item flashes ([DRAG-6.22](drag-6-preview-reconciliation.md)).

**Automation test:** `tests/ui/card-checkbox-writes.spec.ts`

## DRAG-6.42 — A refused check of a Card's box whose answer lands mid-drag stops the drag, with the failed write's cue

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10

*Given* a Card's box clicked, and before the server's refusal lands the user starts dragging item `X`, *when* the refusal lands, *then* the drag ends at once: no carried copy or ghost is left, `X` renders wherever the reloaded board has it, and nothing is written for `X`, releasing the pointer afterwards included. A banner along the window's top edge reads “Your last move didn’t save, so the board reloaded. Nothing moved.”, over “Loading board…” and on the reloaded board, and `X` gets the stopped-item flash ([DRAG-6.20](drag-6-preview-reconciliation.md)). *Given* instead a column drag running when the refusal lands, *then* it ends at once, showing the server-saved column order, sends no reorder request, and shows the same banner, with no flash ([DRAG-6.26](drag-6-preview-reconciliation.md)).

**Automation test:** `tests/ui/card-checkbox-writes.spec.ts`

## DRAG-6.43 — A click on a Card's box while an earlier write of the Card is in flight keeps what that write does

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki board-drag-interaction §8, wiki item-attachment §12

*Given* merged column `A`, covering a workflow's first workphase, with Card `P`, Active in it, and Stub `X`, attached to `P`, saved as Quick, with own status `active`, *when* `X` is detached by popping out to `A` and releasing there ([DRAG-5.26](drag-5-detach-and-overflow.md)), and before that write's answer lands, `X`'s Card's box is clicked, *then* from the click `X` is drawn as a Card, first in the Done column, with its box checked: it isn't drawn back as `P`'s Stub, and isn't in `A`. Two writes are sent, the detach and then the status, in that order. Once both answers land, `X` is Free, with `X.parentId` still `P`, Done, still saved as Quick, and its Card is first in the Done column, with its box checked.

**Automation test:** `tests/ui/card-checkbox-writes.spec.ts`

## DRAG-6.44 — A pending Card is drawn with the Tracking choice its drop leaves from the release, and a re-drag before the answer starts from it

**Priority:** P1 · **Status:** Automated · **Rule:** wiki board-drag-interaction §10, wiki board-drag-interaction §5a, wiki item-status §4.7

*Given* the board of [DRAG-3.51](drag-3-card-column-bands.md), and Free Active Card `Q`, saved as Quick, with no workphase, in `A`, *when* `Q` is released in `B`'s middle band, *then* from the release `Q`'s pending Card is in `B` with no box, and once the answer lands `Q` is Active in `Review`, saved as Workflow, still with no box. *When*, before that answer lands, `Q` is picked up again and carried over `A`, the Backlog column and the Done column, *then* its shortCard copies draw no box anywhere: the re-drag starts from Workflow, the choice the pending drop leaves. *Starting again, when* `Q` is released on the Done column, *then* from the release its pending Card is first in the Done column, with its box checked, and stays so once the answer lands. *When* it's released in the Backlog column's middle band instead, *then* from the release its pending Card is in the Backlog column, with its box unchecked.

**Automation test:** `tests/ui/drag-quick-card.spec.ts`
