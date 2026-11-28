# A Comment Is True About the Code

The one comment rule every check holds code to: the writer before a stop, the Code Reviewer on the diff, and the drift pass in an audit. The rest of the comment conventions, for whoever writes or reviews code, are in `.claude/guides/code-comments.md`.

## The rule

**A comment, module header, test title, directive, contract description (a schema's `.describe()` text) or `AGENTS.md` line says nothing the code doesn't bear out.** A reader trusts it over the code beside it. The ways one goes wrong:
- a statement the code doesn't bear out, or a test title that promises what its test doesn't check;
- a claim with "never", "always", "every" or "only" that one path in the code breaks, or a summary of the usual path that leaves out the exception the code makes;
- a hierarchy term (Card, Stub, Free, attached, child) used for something other than what the code handles;
- a pointer to a file, symbol, test or wiki section that's gone, or that's the wrong one;
- a list of callers, readers or files that names one that isn't, or that claims to be complete and isn't;
- a directive whose stated reason no longer holds;
- a module header that claims something its file doesn't do;
- a directory `AGENTS.md` that misstates the code, or whose file list names a file that's gone or leaves one out;
- a TODO that's already done.

Each one has these lines:
- **Write:** before a phase's stop, re-read every comment, header, title, description and `AGENTS.md` line your change touched, and every one it made stale, against the code as it now stands. To find the stale ones, search for each name your change renamed, moved or removed.
- **Review:** a comment, header, title or description the diff changed or left stale that says what the code doesn't.
- **Audit (drift):** each one in scope that's wrong or misleading about the code. It's Fix Now, however small (`.claude/guides/audit-workflow.md`, "Tiers"). This is the only comment rule an audit checks. The conventions in `code-comments.md` are the writer's and the reviewer's, so an audit pass doesn't need that guide.
