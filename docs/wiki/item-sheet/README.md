# Item Sheet

**Test suite:** [`../../test-plans/item-sheet/`](../../test-plans/item-sheet/)

**Related:** [`../item-status/`](../item-status/),
[`../item-attachment/`](../item-attachment/) and
[`../item-positioning/`](../item-positioning/) (the rules a write from the
Sheet follows, like a write from anywhere else)

This page answers "what does an item's Sheet do." The Sheet is an item's
full detail view (the [wiki README](../README.md)'s Vocabulary). It
isn't designed yet. What it does today is a working placeholder,
described under Open questions, so this page states no rules of its own,
and no test case is derived from it. A write made from the Sheet follows
the same rules as a write from anywhere else.

---

## Open questions

Not settled. Don't derive test cases from anything in this section. Everything outside it is settled.

- **The Sheet's layout and behavior as a whole.** Everything below is
  today's working placeholder, kept minimally functioning until the Sheet
  is designed.
- **The parent picker.** It lists items from the item's own project,
  leaving out the item itself and its descendants. It applies no depth
  cap, so it can offer a parent the API refuses
  ([`../item-attachment/`](../item-attachment/) §8), and picking one shows
  the API's error. Whether it should offer legal parents from other
  projects, which the API accepts
  ([`../item-attachment/`](../item-attachment/) §9), is undecided.
- **The Attached checkbox.** It's shown only when the item has a parent,
  and attaches or detaches the item.
- **The children list.** It lists the item's children, each with an
  Attached/Detached toggle.
- **Adding a child.** It creates an Attached child, which holds no
  workphase ([`../item-attachment/`](../item-attachment/) §2a, §14). At
  the cap it shows disabled, by the shared rule
  ([`../item-attachment/`](../item-attachment/) §14). Its Quick option is
  a rule of that section's too. How the option looks, and where it sits
  in the form, are part of the placeholder. So is how the form shows a
  choice the project fixes: where the project's workflow can't track the
  child, the child is saved as Quick with the option or without it, and
  the form shows the option as it does anywhere else.
- **The Tracking control.** What it writes, that it's shown only for a Free
  item, and what the board and the Sheet show after its answer or its
  refusal are a rule ([`../item-status/`](../item-status/) §4.7). How it
  looks, and where it sits in the Sheet, are part of the placeholder.
- **After a reparent.** The Sheet reads the item again, so what it
  shows of the item's depth, its children and the add-child control
  follows the new place.
- **The item's status.** Whether the Sheet shows an item's status and its
  effective status, and how it sets one
  ([`../item-status/`](../item-status/) §3, §5). Today it shows and sets
  none, and its children list has no control for a child's status.
- **What the Sheet draws over.** It draws above the board and every
  modal on it, the notifications bell's open list included, its backdrop
  dimming them.
