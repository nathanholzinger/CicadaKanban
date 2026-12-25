# Code Readability

The rules for judging how code reads, in every TypeScript file: `.ts`, `.tsx` and `.mts`. Prettier's format is the standard, and `npm run check` fails on anything it would change; these rules cover what it can't fix. Each rule's labeled lines say what each tier does with it (`.claude/guides/documentation-standards.md`, "Domain guides").

**Conditionals nest at most two deep.** Three or more levels of ternaries, `&&` chains or `if` blocks become early returns, or named pieces: a variable, a function, or in JSX a sub-component.
- **Write:** flatten or name the third level.
- **Review:** a conditional the diff nests three deep.

**A className whose logic is buried among static classes keeps the static ones in a named constant,** and only the conditional or dynamic part inline. Prettier never wraps a className, so a long one stays long.
- **Write:** name the static part.
- **Review:** a className the diff leaves with its condition buried in a long static string.

**An inline object argument that makes Prettier spread a call one argument per line is named in a `const` above the call,** when that brings the call back onto one line. The same goes for a computed `${…}` in a template literal. A test's or a `describe`'s title and its tags are the exception: they stay written inside the call, since the test catalog's tooling reads case IDs and tags from the call itself, and `check:docs`' `test-title` rule fails a title or tags it can't read.
- **Write:** name the object, or the computed value.
- **Review:** a call the diff spreads one argument per line that naming its object would bring back onto one line, unless what it would name is a test's title or tags.
- **Audit (duplication):** the same object shape passed in several calls, which a shared helper should build.

**An inline object type that repeats gets a name** (`type X = {…}`), reused at each site, so the copies can't drift apart.
- **Write:** look for a named type before writing a shape inline.
- **Review:** a shape the diff writes twice.
- **Audit (duplication):** the same inline shape in more than one file.
