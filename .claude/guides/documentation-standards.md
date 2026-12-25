# Documentation Standards

The rules every role follows for every kind of document in this repo: what's living and what's transient, who owns what, which way references point, and how changes reach a doc's owner.

A doc's own conventions (how a wiki page is laid out, how a test case is written) live with that doc, not here:

| Doc | Its own conventions |
|---|---|
| The wiki | `docs/wiki/README.md` |
| Test plans | `docs/test-plans/README.md` |
| Code comments and module headers | `.claude/guides/code-comments.md`, and `.claude/guides/comment-truth.md` for the rule every check holds a comment to |
| Story and epic plans | `.claude/guides/story-plan-template.md` |
| Closing a story | `.claude/guides/story-done-checklist.md` |
| Audits | `.claude/guides/audit-workflow.md` |

## Living and transient

- **A living doc states what is true now.** Its owner keeps it current. A change overwrites what's no longer true; it doesn't preserve it alongside.
- **A transient doc serves one piece of work.** It stops being maintained when that work closes, then moves to `docs/archive/` and is never edited again. A reader of a transient doc should assume it's out of date.
- **Frozen:** everything in `docs/archive/`.

## Who owns what

The owner edits the doc. Everyone else hands changes off (see Handoffs).

| Doc | Kind | Owner | Other roles |
|---|---|---|---|
| `docs/wiki/**` | living | PO | Hand changes off to the PO |
| `docs/test-plans/**` | living | Test Planner | The Test Reconciler writes each case's status and Automation test line. Everyone else hands changes off to the Test Planner |
| Code comments and module headers | living | Whoever changes the code, in the same change | — |
| `bruno/` requests and their `docs` blocks | living | Whoever changes the endpoint a request covers, in the same change | A `docs` block follows `.claude/guides/code-comments.md`'s rules. The checker reads it as Markdown ("What the checker checks"), so rule (g), naming no `.claude/` or `AGENTS.md` file, holds by hand |
| A directory's `AGENTS.md` | living | Whoever changes code in that directory, in the same change | — |
| Root `AGENTS.md` | living | Architect | May fix a statement their own change made false, in the same change, and list it in the handoff |
| `.claude/` guides, personas, agents | living | Architect; Nathan approves | A role drafts changes to its own persona on request |
| Agent memory | living, shared by every persona | Architect runs the pruning passes | Any agent writes memories |
| Roadmaps, epic plans, story plans | transient | Whoever writes it (usually Nathan, the Architect or the PO) | Anyone may write or edit one; each role fills in its own template sections |
| Decisions docs | transient | Whichever role runs the deliberation | — |
| Audits | transient | The Auditor session that runs the audit | — |
| Coverage reviews, Reconciler reports, round tables | transient | Their author | The Test Reconciler saves a coverage review the Test Reviewer writes |
| `docs/archive/**` | frozen | Nobody edits these | — |

**Agent memory holds only what the repo can't.** Memory stays on this machine, unversioned and unreviewed, and a memory loads only when it's recalled, so a rule kept only there applies only when it happens to be recalled. It keeps what's about working with Nathan (his preferences, motivations and calibration), this machine's environment, outside references, and work in flight. Anything an agent in another session or on another machine should follow, or that Nathan would want to review, goes to its home in the repo (Where knowledge lives), and a memory about it is at most a one-line pointer. A memory names an epic by its roadmap title, since the numbers shift.

## Where knowledge lives

Where to put what you learn:

| Kind of knowledge | Home |
|---|---|
| Product behavior | The wiki |
| A doc collection's conventions | Its README, or the guide the table at the top names |
| How a kind of work is done | `.claude/guides/` |
| A role's behavior | Its persona or agent file |
| Work in flight, decisions and deferrals | Planning docs |
| Working with Nathan, this machine's environment, outside references | Agent memory |
| How the code works | The code's own tiers, below |

The wiki describes behavior, not code. How the code works lives in the code's own tiers:

| Scope | Home | What it holds |
|---|---|---|
| One file | Its module header, where the file needs one (`.claude/guides/code-comments.md`) | What the file owns, and what it deliberately doesn't. Two to four lines is the norm, not a cap: a state machine's header also names its states and what moves it between them. |
| One directory | That directory's `AGENTS.md`, which Claude Code loads the first time an agent opens a file under it | The mental model, rules that span modules, and "don't reinvent this" rules. A directory whose files share one model (`client/src/components/workflow/`) also gives one line per file; an area's file (`server/`, `server/src/db/`, `client/src/`, `tests/`) leaves that to the module headers. Never a second copy of a module header. |
| The whole repo | Root `AGENTS.md` | Repo-wide architecture and conventions |

There is no separate consolidated implementation doc.

## Domain guides

A domain guide holds the rules for judging code in one technology: `react-components.md`, `styling.md`, `database.md` and `routes-and-errors.md`, plus `code-readability.md` for every TypeScript file. Each opens with the paths it applies to. Three more guides carry the same labels, and are read by name rather than through an area file: `comment-truth.md`, the one comment rule every tier checks; `code-comments.md`'s conventions, with `Review:` lines; and `testing-strategy.md`'s layer rule, with an `Audit (drift):` line.
- **Each rule is stated once,** as a bold statement, with a labeled line for each tier that acts on it, and only those: **Write:** for the Coder, **Review:** for the Code Reviewer (`.claude/agents/code-reviewer.md`), and **Audit (<lens>):** for the audit pass with that lens: `correctness`, `drift`, `responsibility` or `duplication`. Fix Now or Watch List calibration goes in the `Audit` line. Where every rule in a section takes the same lines, the section states them once, at its top.
- **A guide or an area file.** A directory's `AGENTS.md` holds facts about its code: the model, where things are, which primitive to use. Every tier holds code to them, so it has no labeled lines. It loads only when a file in its directory is opened, so a rule that's checked outside that directory keeps a line in a guide that points to it.
- **Routing.** Each area's `AGENTS.md` ends by naming its domain guides. Whoever works there reads each one whole, and their persona or agent file names the label they act on.

## Which way references point

A reference should run from the thing that changes more to the thing that changes less.

- **Transient → anything:** allowed. The reference is expected to go stale.
- **Living → transient:** not allowed. A living doc never cites a plan, an audit or a decisions doc as an authority, an example or a source.
  - **One exception:** a process doc may name a transient doc as *the place where open work is tracked*, such as the roadmap. Each such line carries the checker's ignore marker, so every exception is visible.
- **Living → living:** allowed, but only to stable anchors:
  - **a wiki section.** From outside the wiki, write `wiki <page> §N`, where the page is the wiki folder's name. N may name a subsection or an inserted section. Inside the wiki, the wiki README's own forms apply.
  - **a test-plan case,** by its qualified ID;
  - **code,** as `<file>::<symbol>`, never a line number. The file name alone when it's unique, otherwise the shortest path that makes it unique;
  - **a feature folder,** by relative link. The wiki and the test plans share folder names.
- **The wiki names no code.** No file paths, function names, constants, or DOM and test attributes. Behavior surfaces are fine: API routes and field names, status codes, and tuning-panel value names.
- **Code comments never name `.claude/` files or `AGENTS.md` files.**
- **Test plan ↔ test file:** `docs/test-plans/README.md` defines how a case and its tests point at each other.

**Wiki page names and section numbers are a contract.** Code pointers and test plans cite them, and the test-plan folders mirror the page names, except for a page of shared rules, which has no catalog (the wiki README).
- **Sections:** the PO never renumbers a section, and a removed section's number is never reused.
- **A moved rule:** when a rule moves to a different section, the story's handoff says so and the pointers follow. The checker can confirm a section exists, but not that it still holds the rule.
- **Pages:** renaming or splitting a page, or renumbering its sections, is a piece of work of its own, and its handoff carries an old → new map.

## History

- **A living doc states what is true now.** Past versions live in git.
- **No provenance:** not who decided, when, or which story, audit, finding or decision it came from.
- **No narration of how the doc or the code used to be** ("used to", "previously", "an earlier draft"). Describing what happens to an item when its state changes is fine: a moved item's position "no longer compares against anything" is a rule, not history.
- **A reason stays, in the present tense.** A rejected alternative is written as "why not X", so it stays true as long as the rule does and stops the next reader proposing X again.

```text
✗  Ruled by the PO during Story 6's hands-on: the drop lands where the ghost is.
✗  The drop used to follow the pointer's half of a card; it now lands where the ghost is.
✓  The drop lands where the ghost is. Choosing by which half of a card the pointer is
   over can land the item somewhere the ghost never showed.
```

## The Planned marker

The wiki can describe a rule before it's built, so the Test Planner and the Coder can work in parallel. The marker is how every role tells "decided but not built" apart from "built":

- **The token.** One fixed token, `**Planned:**`, marks a wiki passage that is decided but not yet built. Unmarked means built.
- **What it names.** The passage it will replace, if there is one. Never a story.
- **What's in force meanwhile.** Until the marker comes off, the passage it replaces is still the rule: code, tests and audits follow it. A note on that passage pointing to its replacement (in the wiki README's form) doesn't change that. The note is not a Planned marker.
- **Who adds it.** The PO writes a rule in as Planned when Nathan ratifies it, whether that's before a story starts or while one is open.
- **Who clears it.** A story's plan lists the Planned passages it builds. At close, the PO removes the markers of those the handoff lists as built, and deletes the passages they replace. A listed passage the story didn't build keeps its marker.
- **Who relies on it:**
  - the Test Planner writes cases for a Planned passage ahead of the build;
  - an audit doesn't flag code that lags behind a Planned passage.

How the marker is written on a page is the wiki README's.

## Handoffs

**Never edit a living doc you don't own.** When your work makes one wrong, or needs it to change, walk back any claim of yours that says otherwise and hand it off to the owner, even when an audit's suggested fix names an edit to that doc. Ownership keeps each read independent: a Test Planner judging coverage against the wiki checks the feature apart from whatever was built, so a false claim is never made true by editing the doc that would catch it.

**A handoff is a request; the owner decides.** Code follows the wiki, not the other way round. A behavior the code already has becomes a rule only when it's ruled on. If the ruling goes the other way, the code changes back.

- **During a story:**
  - changes to the wiki, test plans or root `AGENTS.md` go in the story plan's living-docs handoff;
  - a question for another role goes in the plan's Triage, or in its Open questions when it blocks the work (`.claude/guides/story-done-checklist.md`, "Scope creep");
  - a ruling Nathan makes while the story is open goes into the wiki when he makes it, marked Planned if it isn't built yet, so the Test Planner can write cases before close. The plan's Amendments records it.
- **At story close:** the owners apply the handoff, in the order `.claude/guides/story-done-checklist.md` sets.
- **Outside a story:** the handoff goes in your report to Nathan.

**Living docs you do own get fixed in the same change** that made them wrong: comments, module headers, and the `AGENTS.md` of the directory you changed.

## The archive

- **What goes there:** closed transient docs, in `docs/archive/`, flat, under their original file names.
- **When:**
  - a story plan, its audit and its coverage reviews, at the story's sign-off;
  - any other audit, once every required finding has a disposition;
  - a round table, once its outcomes are written up;
  - any other transient doc, when the work it served closes.
- **Nothing in it is edited, and no living doc links to it.** Agents skip it unless asked to look there.

## What the checker checks

`npm run check:docs` enforces the mechanical parts of these rules in code, tests, `AGENTS.md` files, `.claude/`, the wiki, the test plans and the `docs` blocks of `bruno/` requests, which it reads as Markdown (the rest of a `.bru` file isn't prose, and isn't read). It flags:
- story, epic, phase, audit, ledger and decision IDs, and dates;
- section pointers in the wrong form, or pointing at a section that doesn't exist;
- `<file>::<symbol>` references that don't resolve;
- references to files in the transient folders;
- test-plan case IDs that don't match a case in the catalog, and a suite's Next ID that would reuse one;
- code names in a wiki page: a `<file>::<symbol>`, a code file or a code path (`wiki-code-name`). The wiki describes behavior, not code;
- a test's or a `describe`'s title that the catalog tooling can't read, such as a name or a table row's field, or tags not written out as strings in the call, such as `{ tag: SMOKE }` or `{ tag }` (`test-title`). `report:catalog` and `check:e2e-areas` read case IDs and tags from the call itself.

`.claude/guides/code-comments.md` lists the comment rules and their IDs. `--rules <id>,…` limits a run to the named rules.

**A genuine exception carries an ignore marker** on the line above, with a reason:

```text
<!-- check-docs-ignore-next-line transient-link -- names where open work is tracked -->
// check-docs-ignore-next-line transient-id -- a date-parsing fixture, not provenance
```

Everything the checker can't judge, such as history narration, restated rules and wrong claims, is the writer's and the reviewer's job. A code quality audit takes only a wrong claim, in code: a comment, module header or `AGENTS.md` that's wrong or misleading about the code.
