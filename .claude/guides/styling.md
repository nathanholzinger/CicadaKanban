# Styling

The rules for judging class names and styles: the class strings in `client/src/**/*.tsx` and the files that export them, and `client/src/index.css`. Tailwind v4, configured in CSS. Each rule's labeled lines say what each tier does with it (`.claude/guides/documentation-standards.md`, "Domain guides").

**A class string of 5+ classes used in 2+ places becomes a named constant,** exported from a co-located `*Utils.ts` file beside the components that use it, as `components/item-detail/pillUtils.ts` does. Repeated markup, not just classes, becomes a component (`.claude/guides/react-components.md`). Never `@apply`: a constant is imported, so a search for it finds every use.
- **Write:** before writing a long class string, look for a constant that already holds it, and for a parallel use that should share one.
- **Review:** judge the diff's choice without searching: a long class string the diff writes twice, or one that copies a constant the changed files already import.
- **Audit (duplication):** search the scope for the same class string across files.

**A class name is never assembled at run time.** Tailwind generates only the classes it finds whole in source, so `'bg-' + color` produces a class with no style behind it. A variant comes from a lookup map of full class names.
- **Write:** map each variant to its full class name.
- **Review:** a class name built from parts.
- **Audit (correctness):** a class name built from parts, which renders unstyled.
