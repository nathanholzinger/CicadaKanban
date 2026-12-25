# Client — Working Notes

The rules for a change anywhere under `client/src/`, its tests included. The board's drag
layer has its own notes in `components/workflow/AGENTS.md`. Module headers in `lib/` and
`components/workflow/` say what each file owns: read the header before assuming a helper
doesn't exist yet.

## Writes

- **Update local state first, then call the API.** A drag never waits on the network.
- **Every item or project write folds its response through
  `lib/positionedWrite.ts::applyWriteResponse`:** the board's item writes by way of
  `components/workflow/itemWriteReconciliation.ts::completeItemWrite`, and the sidebar's
  project writes by way of `components/sidebar/useProjectCollection.ts::foldWrite`. Answers
  for different rows can land out of order, so the board and the sidebar both number each
  write and ask the same file's `positionRecord` which rows a later-sent write has already
  set: that's `applyWriteResponse`'s `newer`. How the board numbers its writes, and holds an
  item's status, workphase and tracking to the same rule, is in
  `components/workflow/AGENTS.md`.
- **An answer handler checks that it's still current before it applies anything:** that no
  newer write or read has already set its rows, and that the screen it was for is still the
  one showing. A first load or a reload that answers after a newer write, or after the
  selection changed, otherwise puts old state back. Route a new read or write through the
  guard that already exists: `positionedWrite.ts::positionRecord` for a write,
  `components/workflow/useBoardLoad.ts`'s latest-load rule for the board's reads, and
  `sidebar/useProjectCollection.ts`'s `readProjects` for the sidebar's.

## Types

- **`api/generated.ts` is generated, never edited** (root `AGENTS.md`). The UI's aliases and
  request inputs live in `api/transportTypes.ts`, and `PositionScope` derives from the
  generated declarations; existing UI optionality stays explicit.
- **A row `types.ts` writes by hand is held to its wire declaration** by
  `server/tests/contracts/generationBoundary.test.ts`: equal to it, or narrower where the UI
  names fewer values or leaves a field optional. The test fails when the wire drops or
  retypes a field the row has.

## Tests

- **Never hand-write an Item or Project literal in a test:** use
  `test/itemFixture.ts::makeItem` or `test/projectFixture.ts::makeProject`.

## Toolchain quirks

- **`npx tsc --noEmit -p .` in `client/` type-checks nothing.** `client/tsconfig.json` only
  references the real configs, so it exits 0 over a type error. Use root `npm run check`.
- **`react-hooks/refs` flags every field read off a hook's result once the result carries a
  ref callback:** with `ref={row.setNodeRef}`, `{...row.attributes}` errors "Cannot access
  refs during render". Destructure at the call site
  (`const { setNodeRef, attributes } = useItemRow(...)`). It isn't a real ref read, so don't
  suppress it.
- **`react-hooks/immutability` can report a false positive elsewhere in a component** when a
  plain function is called inline in JSX (`{someHelper(x)}`). Compute the value before the
  `return` and reference a bare variable in the JSX.
- **`react-hooks/set-state-in-effect`** fires when an effect calls a state setter
  synchronously, directly or through a local callback. A setter inside `.then()` or
  `.catch()` is fine.
  - **State that resets when a prop changes:** add `key={prop}` at the call site and delete
    the effect, where the `useState` initializers already give the reset values.
  - **A component that must survive the prop change,** such as one with a slide-out
    transition: key an inner component on the prop instead. To keep showing the last content
    while closing, adjust state during render, not a ref, since `react-hooks/refs` flags a
    ref write during render.
  - **A data-fetching effect that sets loading synchronously,** and is also called from event
    handlers (`components/workflow/useBoardLoad.ts`'s `loadBoard`), has no clean structural
    fix. Suppress it with `eslint-disable-next-line` and a reason.
- **`// eslint-disable-next-line` must sit directly above the line ESLint reports.** For a
  multi-line `useEffect`, `react-hooks/exhaustive-deps` reports on the dependency array's
  closing line, not the opening one. A misplaced directive suppresses nothing and adds an
  "unused eslint-disable directive" warning.
- **The Tailwind Prettier plugin trims a leading space in a class string inside a
  `className` expression:** `` `${base}${on ? ' leading-none' : ''}` `` becomes
  `borderleading-none` after `prettier --write`. Write the join in the template instead:
  `` on ? `${base} leading-none` : base ``.

## Domain guides

`.claude/guides/react-components.md`, `styling.md` and `code-readability.md`. Read each whole;
your persona or agent says which of its labeled lines are yours.
