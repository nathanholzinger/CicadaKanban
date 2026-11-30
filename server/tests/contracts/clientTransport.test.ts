// An independent inventory of the client's API calls: every request the client's API modules make, read
// from their source (not from the contract document or the generated declarations), and what each one
// names. A call must name a registered operation (its method and path template), and its response must be
// declared from that operation's generated answer (`OkBody<'operationId'>`), or be one of the exceptions
// below, which are view models the UI keeps apart from the wire, each with its reason. So a request the
// client sends to a route the contract doesn't have, a call whose declared answer is another operation's,
// and a response that goes undeclared all fail here; and the operations no client call reaches are listed
// with their reasons, so a new one has to be accounted for.

import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { contractOperations } from '../../src/schemas/openapi.js';
import type { Operation } from '../../src/schemas/openapi.js';

const apiDirectory = fileURLToPath(new URL('../../../client/src/api/', import.meta.url));
const notModules = new Set(['generated.ts', 'shared.ts', 'transportTypes.ts']);

type Call = { module: string; fn: string; method: string; path: string; declared: string | undefined; kind: string };

/** Every `apiJson`, `apiVoid` and `apiRequest` call in the client's API modules. */
function clientCalls(directory = apiDirectory): Call[] {
  const calls: Call[] = [];
  const modules = readdirSync(directory).filter(
    file => file.endsWith('.ts') && !file.endsWith('.test.ts') && !notModules.has(file),
  );
  for (const module of modules) {
    const source = ts.createSourceFile(
      module,
      readFileSync(path.join(directory, module), 'utf8'),
      ts.ScriptTarget.Latest,
      true,
    );
    // The operation an `OkBody<'id'>` names, anywhere under a node.
    const okBodyIn = (node: ts.Node): string | undefined => {
      let found: string | undefined;
      const look = (child: ts.Node) => {
        if (ts.isTypeReferenceNode(child) && child.typeName.getText(source) === 'OkBody') {
          const [first] = child.typeArguments ?? [];
          if (first && ts.isLiteralTypeNode(first) && ts.isStringLiteral(first.literal)) found ??= first.literal.text;
        }
        ts.forEachChild(child, look);
      };
      look(node);
      return found;
    };
    const visit = (node: ts.Node) => {
      if (ts.isCallExpression(node) && ts.isIdentifier(node.expression)) {
        const kind = node.expression.text;
        if (kind === 'apiJson' || kind === 'apiVoid' || kind === 'apiRequest') {
          const [target, init] = node.arguments;
          let template: string;
          if (ts.isStringLiteralLike(target)) template = target.text;
          else if (ts.isTemplateExpression(target))
            template = target.head.text + target.templateSpans.map(span => `{}${span.literal.text}`).join('');
          else throw new Error(`${module}: a call whose path is not a string or a template; review the scan`);
          let method = 'get';
          if (init && ts.isObjectLiteralExpression(init)) {
            for (const property of init.properties) {
              if (ts.isPropertyAssignment(property) && property.name.getText(source) === 'method') {
                if (!ts.isStringLiteralLike(property.initializer))
                  throw new Error(`${module}: a method that is not a string literal; review the scan`);
                method = property.initializer.text.toLowerCase();
              }
            }
          }
          // The function the call is in: a declaration, or an arrow or function expression a constant holds.
          let fn: ts.Node | undefined = node;
          let fnName: string | undefined;
          while (fn && fnName === undefined) {
            if (ts.isFunctionDeclaration(fn) && fn.name) fnName = fn.name.text;
            else if (
              (ts.isArrowFunction(fn) || ts.isFunctionExpression(fn)) &&
              ts.isVariableDeclaration(fn.parent) &&
              ts.isIdentifier(fn.parent.name)
            )
              fnName = fn.parent.name.text;
            else fn = fn.parent;
          }
          if (!fn || fnName === undefined)
            throw new Error(`${module}: a call outside a named function; review the scan`);
          // A call declares its answer in its own type argument; `apiRequest` returns the raw response, so the
          // function that reads the body declares it instead.
          const typeArgument = node.typeArguments?.[0];
          const declared = typeArgument ? okBodyIn(typeArgument) : kind === 'apiRequest' ? okBodyIn(fn) : undefined;
          calls.push({
            module,
            fn: fnName,
            method,
            path: `/api${template.split('?')[0]}`,
            declared,
            kind,
          });
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  return calls;
}

const normalized = (template: string) => template.replace(/\{[^}]+\}/g, '{}');
const operationKey = (operation: Operation) => `${operation.method} ${normalized(operation.path)}`;

/** What disagrees between the calls and the operations: the problems, and the operations no call reaches. */
function compare(calls: readonly Call[], operations: readonly Operation[], exceptions: Record<string, string>) {
  const problems: string[] = [];
  const reached = new Set<string>();
  for (const call of calls) {
    const where = `${call.module}#${call.fn}`;
    const operation = operations.filter(o => operationKey(o) === `${call.method} ${normalized(call.path)}`);
    if (operation.length !== 1) {
      problems.push(`${where}: ${call.method} ${call.path} names no registered operation`);
      continue;
    }
    reached.add(operationKey(operation[0]));
    // A call that returns a body declares it from the operation it names. A void call reads none.
    if (call.kind === 'apiVoid') continue;
    if (call.declared === undefined) {
      if (!(where in exceptions))
        problems.push(`${where}: its response is declared from no operation, and is no listed exception`);
    } else if (call.declared !== operation[0].operationId) {
      problems.push(`${where}: declares ${call.declared}'s answer for ${operation[0].operationId}'s request`);
    } else if (where in exceptions) {
      problems.push(`${where}: is listed as an exception, and is declared from its operation`);
    }
  }
  const uncalled = operations.map(operationKey).filter(key => !reached.has(key));
  return { problems, uncalled };
}

// A response the client types by hand, because the UI's model is narrower than the wire's: the keys are
// `module#function`, and each reason says what differs. `generationBoundary.test.ts` checks the hand-written
// row against the wire's on every other field.
const exceptions: Record<string, string> = {
  'agents.ts#fetchAgents':
    "The UI's Agent has a surface of chat, code or cowork; the wire's is a string, since an edit stores an empty one.",
  'agents.ts#createAgent': "As fetchAgents: the UI's Agent row.",
  'agents.ts#updateAgent': "As fetchAgents: the UI's Agent row.",
  'attachments.ts#fetchAttachments':
    "The UI's Attachment has a type of the four it offers; the wire's is a string, since any type is stored.",
  'attachments.ts#createAttachment': "As fetchAttachments: the UI's Attachment row.",
};

// The operations no client call reaches, and why. A route the UI never uses is not a defect; one that stops
// being listed here, or starts being called, is for someone to look at.
const uncalled: Record<string, string> = {
  'get /api/health': 'A manual readiness probe, which developers curl. No client code calls it.',
  'get /api/projects/{}': "The sidebar builds from the project list; no UI caller reads one project's detail.",
  'get /api/workflow-templates/{}':
    'The setup modal lists the templates with their workphases; no UI caller reads one alone.',
  'post /api/items/{}/comments':
    'Only the MCP `add_item_comment` tool adds a comment: the item Sheet has no comment form.',
  'get /api/workflows/{}/items':
    "The board reads its items from its own response; no UI caller lists a workflow's items.",
  'put /api/workflows/{}': 'No UI renames or edits a workflow.',
};

describe('the client API modules against the contract', () => {
  const calls = clientCalls();

  it('finds the calls it should, in every API module', () => {
    expect(new Set(calls.map(call => call.module))).toEqual(
      new Set(
        readdirSync(apiDirectory).filter(
          file => file.endsWith('.ts') && !file.endsWith('.test.ts') && !notModules.has(file),
        ),
      ),
    );
    expect(calls.length).toBeGreaterThan(40);
  });

  it('every call names a registered operation, declares its answer from it or is a listed exception, and the unreached operations are the listed ones', () => {
    const { problems, uncalled: unreached } = compare(calls, contractOperations, exceptions);
    expect(problems).toEqual([]);
    expect(Object.fromEntries(unreached.map(key => [key, uncalled[key] ?? 'unexplained']))).toEqual(uncalled);
  });

  it('the exceptions are all calls that exist', () => {
    const where = new Set(calls.map(call => `${call.module}#${call.fn}`));
    expect(Object.keys(exceptions).filter(key => !where.has(key))).toEqual([]);
  });

  // Positive controls: each way a client call can come apart from the contract fails the comparison, naming it.
  it('fails for a call to a route the contract does not have, a wrong declared operation and an undeclared answer', () => {
    const [first] = calls.filter(call => call.kind === 'apiJson' && call.declared);
    const stray = { ...first, path: '/api/no-such-resource' };
    expect(compare([stray], contractOperations, exceptions).problems).toEqual([
      `${first.module}#${first.fn}: ${first.method} /api/no-such-resource names no registered operation`,
    ]);
    const crossed = { ...first, declared: 'getHealth' };
    expect(compare([crossed], contractOperations, exceptions).problems).toEqual([
      `${first.module}#${first.fn}: declares getHealth's answer for ${first.declared}'s request`,
    ]);
    const bare = { ...first, declared: undefined };
    expect(compare([bare], contractOperations, exceptions).problems).toEqual([
      `${first.module}#${first.fn}: its response is declared from no operation, and is no listed exception`,
    ]);
  });
});
