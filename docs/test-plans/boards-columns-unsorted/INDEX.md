# Test Plan — Boards, Columns & Unsorted

**Wiki page:** boards-columns-unsorted

**Suite IDs:** `BCU-1` … `BCU-8`. A case is written by its full ID, `<suite>.<n>` (e.g. `BCU-2.1`), in its own suite file as everywhere else.

| Suite | What it covers |
|---|---|
| [BCU-1 — Boards and what they show](bcu-1-boards-and-what-they-show.md) | A new board's columns, the last board, deleting a board, no board or column write changing an item, the items of every project that uses the board's workflow, preserving the selected board across late loads and shared changes, where an item tracked by Quick shows, and a project that comes to use a workflow |
| [BCU-2 — A column and its range](bcu-2-a-column-and-its-range.md) | What a column covers, its default name and display mode, deleting a column, the range checks on a column write, and a broken column: what it covers, and fixing it |
| [BCU-3 — A board's columns together](bcu-3-a-boards-columns-together.md) | No two columns on a board covering one workphase, a column covering any run of workphases whatever their names, and a board's own column order |
| [BCU-4 — What a workphase write does to columns](bcu-4-workphase-writes-and-columns.md) | A new workphase, a delete that shrinks or deletes columns, a reorder's coverage, broken columns, the reorder going unchecked, and a workflow that gains its first workphase |
| [BCU-5 — Unsorted](bcu-5-unsorted.md) | `uncovered`, `invalidItems`, `noWorkphaseItems` and `needsAttention`, an Attached item's place, attention after filing a parent with attached or detached descendants, and the Active (no workphases) group |
| [BCU-6 — API body references](bcu-6-api-body-references.md) | Missing body owner references on board and column creates, and a reorder's missing ids refusing the entire write |
| [BCU-7 — A workflow's reads](bcu-7-a-workflows-reads.md) | What a workflow's read and its item list return, which items each holds, and a board's items being that list |
| [BCU-8 — The Backlog and Done columns](bcu-8-backlog-and-done-columns.md) | Where each column sits on a board, that no column write changes them, and what each lists |
