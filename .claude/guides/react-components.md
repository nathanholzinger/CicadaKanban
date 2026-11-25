# React Components

The rules for judging a React component or hook: `client/src/**/*.tsx`, and the hooks in `client/src/**/*.ts`. React 19, function components and hooks only. Each rule's labeled lines say what each tier does with it (`.claude/guides/documentation-standards.md`, "Domain guides").

## Hooks

**Hooks follow the rules of hooks, and a dependency array lists everything its callback closes over.** Lint fails a broken rule of hooks (`react-hooks/rules-of-hooks`), but `react-hooks/exhaustive-deps` only warns, and `npm run check` passes a warning. So an incomplete array gets past the gate, and its callback reads a stale value.
- **Write:** leave no `exhaustive-deps` warning in what you change. A suppression sits where `client/src/AGENTS.md` says, with its reason.
- **Review:** a new warning, or a suppression with no reason.
- **Audit (correctness):** an incomplete array, or a suppression whose reason no longer holds, that leaves a callback reading a stale value.

**A repeated hook combination becomes a custom hook:** the same `useState`/`useEffect` shape for the same purpose, or the same data fetch with its loading and error state, in two or more components.
- **Write:** look for an existing hook before writing the combination again.
- **Audit (duplication):** the combination repeated across files.

## State

**State lives in the component that owns it,** not in a shared ancestor "just in case". State passed down more than two or three levels to the one descendant that reads it belongs in a context, or closer to where it's used.
- **Write:** put each piece of state in the lowest component that needs it.
- **Audit (responsibility):** a component holding state that belongs to a descendant or to an unrelated feature.

**Derived state is computed, never copied into its own `useState`.** A value that props or state already determine is computed inline, or with `useMemo` where the cost is real. A copy can fall out of sync with its source.
- **Write:** compute it.
- **Review:** a new `useState` holding a value the component could compute.
- **Audit (correctness):** a copy that can fall out of sync with what it was copied from.

**Memoize only where the cost is real.** `useMemo` and `useCallback` aren't applied to every function and object. What earns one is computation in the render body (a traversal, or filtering or sorting a large list) under frequent re-renders, such as polling or a drag.
- **Write:** memoize that computation, and nothing by default.
- **Audit (correctness):** missing memoization is Fix Now only for a demonstrated or clearly foreseeable cost: large data, or frequent re-renders. Otherwise it's Watch List. An ancestor walk recomputed on every render, even under the 15 s notification poll, is imperceptible at this app's scale of small project trees, so it's Watch List.

## Rendering

**A list's `key` is a stable, unique id,** such as the item's id, never the array index for a list that can reorder, filter, or gain and lose rows. A key warning is fixed, never suppressed or worked around.
- **Write:** key each row by its id.
- **Review:** an index key, or a suppressed key warning.
- **Audit (correctness):** an index key on a list whose order or membership can change, which leaves one row's state on another.

**A component owns one concern.** One that mixes data fetching, presentation and local UI state for an unrelated sub-feature is a split candidate.
- **Write:** give a second concern its own component or hook.
- **Audit (responsibility):** a component with more than one concern, and the seam to split it along.

**Repeated JSX structure becomes a shared sub-component:** the same markup shape with different data, in sibling components.
- **Write:** look for an existing component before writing the shape again.
- **Audit (duplication):** the shape repeated across files.

**A clickable element works from the keyboard.** An element that isn't a button but takes a click (`<div onClick>`, `<span onClick>`) gets `role="button"`, `tabIndex={0}` and an `onKeyDown` that answers Enter and Space. A clickable heading sits inside a `<button>`, or gets the same three. `focus:outline-none` always comes with a `focus-visible:` replacement, such as a ring or an underline.
- **Write:** use a `<button>` where you can; otherwise add all three.
- **Review:** a clickable element with no keyboard path, or `focus:outline-none` alone.
