// Pulls the checkable text out of a file: comments and test titles from code, and every
// line outside a fenced block from Markdown or from a Bruno request's `docs` block. Ignore
// markers come out separately, and are never checked themselves. `testDeclarations` reads
// the same test calls for what they declare, for the catalog report and the E2E area check:
// skips, tags, the `describe` around a test, and the ways a computed title can open.
// `unreadableParts` finds the test calls whose title or tags `testDeclarations` can't read:
// `testDeclarations` drops a test whose title it can't read, and misses the tags it can't read
// on one it keeps.

import ts from 'typescript';

export type SegmentSource = 'comment' | 'title' | 'markdown';

export interface SourcePosition {
  /** 1-based. */
  line: number;
  /** 1-based. */
  col: number;
}

/** A piece of checkable text, at its first character. */
export interface Segment extends SourcePosition {
  text: string;
  source: SegmentSource;
}

/** At the marker's own start. */
export interface IgnoreMarker extends SourcePosition {
  /** The one line the marker covers: the line after the marker's own last line. */
  targetLine: number;
  rules: string[];
  /** Empty when the marker gives no reason. */
  reason: string;
}

export interface Extracted {
  segments: Segment[];
  markers: IgnoreMarker[];
}

const MARKER = 'check-docs-ignore-next-line';
const TEST_CALLEES = new Set(['it', 'test', 'describe']);
/** Members that make a test call a declared skip. `skipIf` is decided at run time, so it isn't one. */
const SKIP_MEMBERS = new Set(['skip', 'fixme', 'todo']);
/** Members that take a title but declare no test: a step, and a hook, which may be titled. */
const NOT_DECLARATIONS = new Set(['step', 'beforeAll', 'beforeEach', 'afterAll', 'afterEach']);
/** Members that, given no title, take a condition and a reason: `test.skip(isMobile, 'no hover')`. */
const CONDITION_MEMBERS = new Set(['skip', 'fixme', 'fail', 'slow']);
/** The most openings one title expands to, so a title built from many conditionals stays small. */
const MAX_OPENINGS = 32;

// A block comment's body ends in `*/`. A Markdown marker arrives without its `-->`:
// `extractMarkdown`'s pattern captures only what sits inside the comment.
export function parseMarker(commentBody: string): { rules: string[]; reason: string } | null {
  const at = commentBody.indexOf(MARKER);
  if (at < 0) return null;
  const rest = commentBody.slice(at + MARKER.length).replace(/\*\/\s*$/, '');
  const separator = rest.indexOf(' -- ');
  const rulePart = separator < 0 ? rest : rest.slice(0, separator);
  const reason = separator < 0 ? '' : rest.slice(separator + 4).trim();
  const rules = rulePart
    .split(',')
    .map(rule => rule.trim())
    .filter(rule => rule.length > 0);
  return { rules, reason };
}

export function parseScript(fileName: string, text: string): ts.SourceFile {
  return ts.createSourceFile(fileName, text, ts.ScriptTarget.Latest, true, scriptKindOf(fileName));
}

export function extractCode(fileName: string, text: string): Extracted {
  return extractFromSource(parseScript(fileName, text));
}

/** `extractCode` over a parse the caller made, for one that reads the same parse for more. */
export function extractFromSource(sourceFile: ts.SourceFile): Extracted {
  const text = sourceFile.text;
  const segments: Segment[] = [];
  const markers: IgnoreMarker[] = [];

  for (const range of commentRanges(sourceFile)) {
    const body = text.slice(range.pos, range.end);
    const start = positionAt(sourceFile, range.pos);
    const marker = parseMarker(body);
    if (marker) {
      markers.push({ ...start, targetLine: positionAt(sourceFile, range.end).line + 1, ...marker });
      continue;
    }
    body.split('\n').forEach((lineText, i) => {
      segments.push({
        text: lineText.replace(/\r$/, ''),
        line: start.line + i,
        col: i === 0 ? start.col : 1,
        source: 'comment',
      });
    });
  }

  segments.push(...testTitles(sourceFile));
  return { segments, markers };
}

/** Where an offset into the file's text sits. */
function positionAt(sourceFile: ts.SourceFile, offset: number): SourcePosition {
  const { line, character } = sourceFile.getLineAndCharacterOfPosition(offset);
  return { line: line + 1, col: character + 1 };
}

export interface MarkdownLine {
  text: string;
  /** 1-based. */
  line: number;
}

/**
 * The lines of Markdown outside a fenced block. A fence closes with the same character, at
 * least as long as the one that opened it, and nothing after the run but spaces or tabs, so a
 * longer fence can show a shorter one inside, and a fence-like line with text after its run is
 * content. An opening fence may carry an info string.
 */
export function unfencedLines(text: string): MarkdownLine[] {
  const found: MarkdownLine[] = [];
  let fence: string | null = null;

  text.split('\n').forEach((raw, i) => {
    const line = raw.replace(/\r$/, '');
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence !== null) {
      const closes =
        fenceMatch &&
        fenceMatch[1][0] === fence[0] &&
        fenceMatch[1].length >= fence.length &&
        /^[ \t]*$/.test(fenceMatch[2]);
      if (closes) fence = null;
      return;
    }
    if (fenceMatch) {
      fence = fenceMatch[1];
      return;
    }
    found.push({ text: line, line: i + 1 });
  });

  return found;
}

export function extractMarkdown(text: string): Extracted {
  const segments: Segment[] = [];
  const markers: IgnoreMarker[] = [];

  for (const { text: line, line: lineNumber } of unfencedLines(text)) {
    let visible = line;
    for (const comment of line.matchAll(/<!--([\s\S]*?)-->/g)) {
      const marker = parseMarker(comment[1]);
      if (!marker) continue;
      markers.push({ line: lineNumber, col: comment.index + 1, targetLine: lineNumber + 1, ...marker });
      visible =
        visible.slice(0, comment.index) +
        ' '.repeat(comment[0].length) +
        visible.slice(comment.index + comment[0].length);
    }
    segments.push({ text: visible, line: lineNumber, col: 1, source: 'markdown' });
  }

  return { segments, markers };
}

/**
 * A Bruno request's `docs` block, read as Markdown. Every other line is blanked rather than
 * dropped, so a finding keeps the line and column the file has. The block starts at a line
 * that is `docs {` and ends at the next one that is a lone `}`; a brace inside a line of
 * the docs doesn't end it. The rest of the file (URL, body, vars) isn't prose.
 */
export function extractBruno(text: string): Extracted {
  let inDocs = false;
  const kept = text.split('\n').map(raw => {
    const line = raw.replace(/\r$/, '');
    if (!inDocs) {
      inDocs = /^docs\s*\{\s*$/.test(line);
      return '';
    }
    if (/^\}\s*$/.test(line)) {
      inDocs = false;
      return '';
    }
    return line;
  });
  return extractMarkdown(kept.join('\n'));
}

export function scriptKindOf(fileName: string): ts.ScriptKind {
  if (fileName.endsWith('.tsx')) return ts.ScriptKind.TSX;
  if (/\.(?:jsx?|mjs|cjs)$/.test(fileName)) return ts.ScriptKind.JS;
  return ts.ScriptKind.TS;
}

// Every comment is either leading trivia of the token after it or trailing trivia of the
// token before it, so asking each token for both finds them all. JSX text is not trivia,
// so a "//" inside it is dropped, as is anything nested inside another comment.
function commentRanges(sourceFile: ts.SourceFile): ts.CommentRange[] {
  const text = sourceFile.text;
  const byPos = new Map<number, ts.CommentRange>();
  const jsxTextSpans: [number, number][] = [];
  const add = (ranges: ts.CommentRange[] | undefined): void => {
    for (const range of ranges ?? []) byPos.set(range.pos, range);
  };

  const visit = (node: ts.Node): void => {
    if (node.kind === ts.SyntaxKind.JsxText) {
      jsxTextSpans.push([node.pos, node.end]);
      return;
    }
    if (ts.isJSDoc(node)) return;
    const children = node.getChildren(sourceFile);
    if (children.length === 0) {
      add(ts.getLeadingCommentRanges(text, node.pos));
      add(ts.getTrailingCommentRanges(text, node.end));
      return;
    }
    for (const child of children) visit(child);
  };
  add(ts.getLeadingCommentRanges(text, 0));
  visit(sourceFile);

  const inJsxText = (range: ts.CommentRange): boolean =>
    jsxTextSpans.some(([pos, end]) => range.pos >= pos && range.pos < end);
  const sorted = [...byPos.values()].filter(range => !inJsxText(range)).sort((a, b) => a.pos - b.pos);
  const outermost: ts.CommentRange[] = [];
  let coveredUntil = -1;
  for (const range of sorted) {
    if (range.pos < coveredUntil) continue;
    outermost.push(range);
    coveredUntil = range.end;
  }
  return outermost;
}

// Each string and template a title is written with (`titlePieces`), inside its quotes, so the
// rules read every title `testDeclarations` does. A step's and a hook's titles are read too:
// they're text in the code, though they declare no test.
function testTitles(sourceFile: ts.SourceFile): Segment[] {
  const titles: Segment[] = [];
  const visit = (node: ts.Node): void => {
    const first = ts.isCallExpression(node) && isTestCallee(node.expression) ? node.arguments[0] : undefined;
    for (const piece of first ? titlePieces(first) : []) {
      titles.push({
        text: piece.getText(sourceFile).slice(1, -1),
        ...positionAt(sourceFile, piece.getStart(sourceFile) + 1),
        source: 'title',
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return titles;
}

// Whether the callee starts from `it`, `test` or `describe`: through a member (`test.skip`),
// and through the call or tagged template that makes the title call a second one
// (`it.each(table)('title', fn)`, ``it.each`a | b`('title', fn)``).
function isTestCallee(callee: ts.Expression): boolean {
  return calleeParts(callee) !== null;
}

interface CalleeParts {
  root: string;
  members: string[];
}

/** The identifier a test callee starts from and the members it passes through, outermost first; null for any other callee. */
function calleeParts(callee: ts.Expression): CalleeParts | null {
  const members: string[] = [];
  let node = callee;
  for (;;) {
    if (ts.isPropertyAccessExpression(node)) {
      members.unshift(node.name.text);
      node = node.expression;
    } else if (ts.isCallExpression(node)) {
      node = node.expression;
    } else if (ts.isTaggedTemplateExpression(node)) {
      node = node.tag;
    } else {
      break;
    }
  }
  return ts.isIdentifier(node) && TEST_CALLEES.has(node.text) ? { root: node.text, members } : null;
}

/** `calleeParts`, but null for a step or a hook too, which take a title and declare no test. */
function declaringParts(callee: ts.Expression): CalleeParts | null {
  const parts = calleeParts(callee);
  return parts && !parts.members.some(member => NOT_DECLARATIONS.has(member)) ? parts : null;
}

export interface TestDeclaration {
  /**
   * The ways the title can begin. A plain title is its own text. Where the start is computed
   * (`${gap ? 'DRAG-1.1, DRAG-1.2' : 'DRAG-1.1'}: …`), it is one text per branch. Any other
   * substitution stays as written (`${name}`).
   */
  openings: string[];
  /** A `describe`: its title covers every test inside it. */
  group: boolean;
  /** Declared a skip, with `.skip`, `.fixme` or `.todo` on the call. */
  skipped: boolean;
  /**
   * The strings the `tag` of the call's details object is written with (`{ tag: ['@a', '@b'] }`),
   * through arrays, spreads and both branches of a conditional, never its condition. A part
   * that isn't a string, such as a name or a call, adds none. Empty when the call has no details.
   */
  tags: string[];
  /** The `describe`s around the call, outermost first. */
  within: TestDeclaration[];
}

/**
 * Every test and `describe` a file declares, with the `describe`s around each. A call is a
 * declaration when it starts from `it`, `test` or `describe` and its first argument is a
 * title: a string, a template, a sum of strings, or a conditional between them. A hook,
 * `test.use` and `test.step` aren't, and neither is a call whose title is a bare name.
 */
export function testDeclarations(sourceFile: ts.SourceFile): TestDeclaration[] {
  const found: TestDeclaration[] = [];
  const visit = (node: ts.Node, within: TestDeclaration[]): void => {
    let inner = within;
    if (ts.isCallExpression(node)) {
      const parts = declaringParts(node.expression);
      const first = node.arguments[0];
      if (parts && first && isTitle(first)) {
        const declaration: TestDeclaration = {
          openings: openingsOf(first, sourceFile),
          group: parts.root === 'describe' || parts.members.includes('describe'),
          skipped: parts.members.some(member => SKIP_MEMBERS.has(member)),
          tags: tagsOf(node.arguments).tags,
          within,
        };
        found.push(declaration);
        if (declaration.group) inner = [...within, declaration];
      }
    }
    ts.forEachChild(node, child => visit(child, inner));
  };
  visit(sourceFile, []);
  return found;
}

/** A test call's part that `testDeclarations` can't read, at the call's own start. */
export interface UnreadablePart extends SourcePosition {
  part: 'title' | 'tags';
}

/**
 * Where a test or `describe` has a title or tags `testDeclarations` can't read, so the catalog
 * report and the E2E area check would miss its case IDs or tags. Each is the call's own start,
 * where an ignore marker reaches it.
 *
 * A title it can't read is a name or a call. Such a call is told from the other calls on `it`,
 * `test` and `describe` by the body it passes after its first argument: a function, or a name
 * or a call given last, except to a member that takes a condition and a reason there
 * (`test.skip(isMobile, reason)`). A call whose title it reads has tags it can't read where
 * `tagsOf` isn't complete. A step and a hook are exempt, as they declare no test. A variable
 * named `it`, `test` or `describe` isn't told apart from the test function.
 */
export function unreadableParts(sourceFile: ts.SourceFile): UnreadablePart[] {
  const found: UnreadablePart[] = [];
  const visit = (node: ts.Node): void => {
    const part = ts.isCallExpression(node) ? unreadablePartOf(node) : null;
    if (part) found.push({ ...positionAt(sourceFile, node.getStart(sourceFile)), part });
    ts.forEachChild(node, visit);
  };
  visit(sourceFile);
  return found;
}

function unreadablePartOf(call: ts.CallExpression): UnreadablePart['part'] | null {
  const parts = declaringParts(call.expression);
  if (!parts) return null;
  const [first, ...rest] = call.arguments;
  if (first && isTitle(first)) return tagsOf(call.arguments).complete ? null : 'tags';
  return passesBody(rest, parts.members) ? 'title' : null;
}

function passesBody(afterTitle: readonly ts.Expression[], members: string[]): boolean {
  if (afterTitle.some(isFunction)) return true;
  const last = afterTitle.at(-1);
  return last !== undefined && isNameOrCall(last) && !members.some(member => CONDITION_MEMBERS.has(member));
}

function isFunction(expression: ts.Expression): boolean {
  return ts.isArrowFunction(expression) || ts.isFunctionExpression(expression);
}

function isNameOrCall(expression: ts.Expression): boolean {
  return ts.isIdentifier(expression) || ts.isCallExpression(expression);
}

/**
 * The tags a call's details object gives (`{ tag: ['@a', '@b'] }`), every string `readTags`
 * finds; none when it has no details. `complete` is false when it may give one they miss: a
 * `tag` that isn't all strings, or isn't a plain property (the shorthand `{ tag }`), a computed
 * key, a spread, or details given by name before a body.
 */
function tagsOf(args: readonly ts.Expression[]): { tags: string[]; complete: boolean } {
  const tags: string[] = [];
  const details = args[1] && unwrapped(args[1]);
  if (!details || isFunction(details)) return { tags, complete: true };
  if (!ts.isObjectLiteralExpression(details)) {
    const beforeBody = args[2] !== undefined && (isFunction(args[2]) || isNameOrCall(args[2]));
    return { tags, complete: !beforeBody };
  }
  let complete = true;
  for (const property of details.properties) {
    const name = property.name;
    if (ts.isSpreadAssignment(property) || (name && ts.isComputedPropertyName(name))) complete = false;
    else if (name && (ts.isIdentifier(name) || ts.isStringLiteral(name)) && name.text === 'tag') {
      complete = ts.isPropertyAssignment(property) && readTags(property.initializer, tags) && complete;
    }
  }
  return { tags, complete };
}

/**
 * Adds the strings a tag is written with to `into`: a string, or an array of them, through
 * spreads and both branches of a conditional, never its condition. False when a part is
 * something else, such as a name, a call or a template with a substitution; the other parts'
 * strings are added all the same.
 */
function readTags(expression: ts.Expression, into: string[]): boolean {
  const inner = unwrapped(expression);
  if (ts.isStringLiteralLike(inner)) {
    into.push(inner.text);
    return true;
  }
  let parts: ts.Expression[];
  if (ts.isConditionalExpression(inner)) parts = [inner.whenTrue, inner.whenFalse];
  else if (ts.isArrayLiteralExpression(inner)) {
    parts = inner.elements.map(element => (ts.isSpreadElement(element) ? element.expression : element));
  } else return false;
  // Every part is read, so one that can't be still leaves the others' strings.
  return parts.map(part => readTags(part, into)).every(Boolean);
}

function isTitle(expression: ts.Expression): boolean {
  return titlePieces(expression).length > 0;
}

/**
 * The strings and templates a title is written with: itself (`unwrapped`), or through both
 * branches of a conditional and both sides of a `+`. Empty for any other expression, such as
 * a name or a call.
 */
function titlePieces(expression: ts.Expression): (ts.StringLiteralLike | ts.TemplateExpression)[] {
  const inner = unwrapped(expression);
  if (ts.isStringLiteralLike(inner) || ts.isTemplateExpression(inner)) return [inner];
  if (ts.isConditionalExpression(inner)) return [...titlePieces(inner.whenTrue), ...titlePieces(inner.whenFalse)];
  if (ts.isBinaryExpression(inner) && inner.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    return [...titlePieces(inner.left), ...titlePieces(inner.right)];
  }
  return [];
}

/** The expression inside the parentheses, casts, `satisfies` and non-null assertions around it, which leave its value as it is. */
function unwrapped(expression: ts.Expression): ts.Expression {
  let inner = expression;
  while (
    ts.isParenthesizedExpression(inner) ||
    ts.isAsExpression(inner) ||
    ts.isSatisfiesExpression(inner) ||
    ts.isTypeAssertionExpression(inner) ||
    ts.isNonNullExpression(inner)
  ) {
    inner = inner.expression;
  }
  return inner;
}

// What the expression can evaluate to, as far as the source shows it: both branches of a
// conditional, every part of a sum or template. Anything else is left as `${…}`.
function openingsOf(expression: ts.Expression, sourceFile: ts.SourceFile): string[] {
  const join = (left: string[], right: string[]): string[] =>
    [...new Set(left.flatMap(a => right.map(b => a + b)))].slice(0, MAX_OPENINGS);

  const inner = unwrapped(expression);
  if (ts.isStringLiteralLike(inner)) return [inner.text];
  if (ts.isConditionalExpression(inner)) {
    return [...new Set([...openingsOf(inner.whenTrue, sourceFile), ...openingsOf(inner.whenFalse, sourceFile)])].slice(
      0,
      MAX_OPENINGS,
    );
  }
  if (ts.isBinaryExpression(inner) && inner.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    return join(openingsOf(inner.left, sourceFile), openingsOf(inner.right, sourceFile));
  }
  if (ts.isTemplateExpression(inner)) {
    return inner.templateSpans.reduce(
      (sofar, span) => join(join(sofar, openingsOf(span.expression, sourceFile)), [span.literal.text]),
      [inner.head.text],
    );
  }
  return [`\${${inner.getText(sourceFile)}}`];
}
