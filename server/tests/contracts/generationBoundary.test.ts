import { execFileSync, spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { positionScopes, sides } from '../../src/domain/positioning.js';
import { positionScopeSchema, sideSchema } from '../../src/schemas/common.js';
import type { ReindexedPosition, Side } from '../../src/lib/positionResolver.js';
import type { PositionScope } from '../../src/lib/itemPositionScope.js';
import { agentSurfaces, type AgentSurface } from '../../src/domain/agents.js';
import type {
  Item as ClientItem,
  ItemDetail as ClientItemDetail,
  ActivityLogEntry as ClientActivityLogEntry,
  PositionScope as ClientPositionScope,
  Project as ClientProject,
  BoardWithDetails as ClientBoardWithDetails,
  Board as ClientBoard,
  ColumnRow as ClientColumnRow,
  CreatedWorkflow as ClientCreatedWorkflow,
  WorkflowWithDetails as ClientWorkflowWithDetails,
  Agent as ClientAgent,
  Attachment as ClientAttachment,
  ItemType as ClientItemType,
  Label as ClientLabel,
  Notification as ClientNotification,
  WorkflowTemplate as ClientWorkflowTemplate,
} from '../../../client/src/types.js';
import type { components } from '../../../client/src/api/generated.js';
import type {
  AssignLabelInput,
  CreateAgentInput,
  CreateLabelInput,
  CreateAttachmentInput,
  CreateItemTypeInput,
  CreateItemInput,
  CreateBoardInput,
  CreateColumnInput,
  CreateProjectInput,
  CreateWorkflowInput,
  CreateWorkphaseInput,
  ColumnOrder,
  UpdateAgentInput,
  UpdateBoardInput,
  UpdateColumnInput,
  UpdateItemTypeInput,
  UpdateItemInput,
  UpdateProjectInput,
  UpdateWorkphaseInput,
  WorkphaseOrder,
} from '../../../client/src/api/transportTypes.js';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
// The server's position arithmetic keeps its own neutral `ReindexedPosition` rather than take the wire
// schema's, so the pair is checked to agree here. The client's view-model rows are hand-written, so a
// wire row must be a valid client row (the client leaves `depth` and `positionScope` optional where a
// response always carries them), and a project is the same shape both ways. A workflow's detail and its
// create's answer are valid client workflows for the same reason, and a column row is a valid client one.
const vocabularyAgreement: [
  Equal<Side, components['schemas']['Side']>,
  Equal<PositionScope, ClientPositionScope>,
  Equal<ReindexedPosition, components['schemas']['ReindexedPosition']>,
  Equal<ClientProject, components['schemas']['Project']>,
  [components['schemas']['Item']] extends [ClientItem] ? true : false,
  // An item's detail, as the Sheet holds it, leaves its children's and its own UI fields optional too.
  [components['schemas']['ItemDetail']] extends [ClientItemDetail] ? true : false,
  Equal<ClientActivityLogEntry, components['schemas']['Activity']>,
  [components['schemas']['WorkflowDetail']] extends [ClientWorkflowWithDetails] ? true : false,
  [components['schemas']['WorkflowCreated']] extends [ClientCreatedWorkflow] ? true : false,
  [components['schemas']['ColumnRow']] extends [ClientColumnRow] ? true : false,
  Equal<ClientBoard, components['schemas']['Board']>,
  [components['schemas']['BoardDetail']] extends [ClientBoardWithDetails] ? true : false,
  Equal<ClientItemType, components['schemas']['ItemType']>,
  // An agent's surface and an attachment's type are the few values the UI names, where the wire's are strings
  // (an edit stores an empty surface, and any type is stored), so the rows agree on every other field and the
  // UI's narrower value is a wire value. The surface the UI names is the server's tuple.
  Equal<Omit<ClientAgent, 'surface'>, Omit<components['schemas']['Agent'], 'surface'>>,
  [ClientAgent['surface']] extends [components['schemas']['Agent']['surface']] ? true : false,
  Equal<ClientAgent['surface'], AgentSurface>,
  Equal<Omit<ClientAttachment, 'type'>, Omit<components['schemas']['Attachment'], 'type'>>,
  [ClientAttachment['type']] extends [components['schemas']['Attachment']['type']] ? true : false,
  Equal<ClientLabel, components['schemas']['Label']>,
  Equal<ClientNotification, components['schemas']['Notification']>,
  // The template's rows carry a creation time the UI leaves out.
  [components['schemas']['WorkflowTemplate']] extends [ClientWorkflowTemplate] ? true : false,
] = [
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
];
// The client's request aliases name narrower fields than the schemas (a string where the wire also takes
// null, a reference that is never null, a field the UI always sends), so each alias must be a valid wire
// request: everything the UI can build is accepted.
type Assignable<From, To> = [From] extends [To] ? true : false;
const clientRequestSubsets: [
  Assignable<CreateItemInput, components['schemas']['ItemCreate']>,
  Assignable<UpdateItemInput, components['schemas']['ItemUpdate']>,
  Assignable<CreateProjectInput, components['schemas']['ProjectCreate']>,
  Assignable<UpdateProjectInput, components['schemas']['ProjectUpdate']>,
  Assignable<CreateWorkflowInput, components['schemas']['WorkflowCreate']>,
  Assignable<CreateWorkphaseInput, components['schemas']['WorkphaseCreate']>,
  Assignable<UpdateWorkphaseInput, components['schemas']['WorkphaseUpdate']>,
  Assignable<WorkphaseOrder, components['schemas']['ReorderEntry']>,
  Assignable<CreateBoardInput, components['schemas']['BoardCreate']>,
  Assignable<UpdateBoardInput, components['schemas']['BoardUpdate']>,
  Assignable<CreateColumnInput, components['schemas']['ColumnCreate']>,
  Assignable<UpdateColumnInput, components['schemas']['ColumnUpdate']>,
  Assignable<ColumnOrder, components['schemas']['ReorderEntry']>,
  // An agent's surface is a string in the alias (the form holds the select's value as one), so it is checked
  // apart from the rest: the alias's other fields are valid wire fields, and every surface the schema names is
  // one the alias can hold.
  Assignable<Omit<CreateAgentInput, 'surface'>, Omit<components['schemas']['AgentCreate'], 'surface'>>,
  Assignable<components['schemas']['AgentCreate']['surface'], CreateAgentInput['surface']>,
  Assignable<Omit<UpdateAgentInput, 'surface'>, Omit<components['schemas']['AgentUpdate'], 'surface'>>,
  Assignable<components['schemas']['AgentUpdate']['surface'], UpdateAgentInput['surface'] | null>,
  Assignable<CreateAttachmentInput, components['schemas']['AttachmentCreate']>,
  Assignable<CreateItemTypeInput, components['schemas']['ItemTypeCreate']>,
  Assignable<UpdateItemTypeInput, components['schemas']['ItemTypeUpdate']>,
  Assignable<CreateLabelInput, components['schemas']['LabelCreate']>,
  Assignable<AssignLabelInput, components['schemas']['LabelAssign']>,
] = [
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
  true,
];
const serverRoot = fileURLToPath(new URL('../../', import.meta.url));

describe('database-free contract generation and vocabulary', () => {
  it('derives server schemas/domain types and client vocabulary from the same values', () => {
    expect(sideSchema.options).toEqual(sides);
    expect(positionScopeSchema.options).toEqual(positionScopes);
    expect(agentSurfaces).toEqual(['chat', 'code', 'cowork']);
    expect(vocabularyAgreement).toEqual(Array(21).fill(true));
    expect(clientRequestSubsets).toEqual(Array(22).fill(true));
  });

  it('keeps schemas and neutral domain modules within their import boundary', () => {
    for (const directory of ['schemas', 'domain']) {
      for (const file of readdirSync(path.join(serverRoot, 'src', directory), {
        recursive: true,
        encoding: 'utf8',
      }).filter(file => file.endsWith('.ts'))) {
        const filename = path.join(serverRoot, 'src', directory, file);
        const source = ts.createSourceFile(filename, readFileSync(filename, 'utf8'), ts.ScriptTarget.Latest, true);
        const visit = (node: ts.Node) => {
          const specifier =
            ts.isImportDeclaration(node) || ts.isExportDeclaration(node)
              ? node.moduleSpecifier
              : ts.isCallExpression(node) &&
                  (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
                    node.expression.getText(source) === 'require')
                ? node.arguments[0]
                : undefined;
          if (specifier) {
            if (!ts.isStringLiteral(specifier)) throw new Error(`Non-literal contract import: ${filename}`);
            const name = specifier.text;
            if (name.startsWith('.')) {
              const relative = path
                .relative(path.join(serverRoot, 'src'), path.resolve(path.dirname(filename), name))
                .replaceAll('\\', '/');
              expect(relative, filename).toMatch(directory === 'domain' ? /^domain\// : /^(schemas|domain)\//);
            } else {
              if (directory === 'domain') throw new Error(`External dependency in neutral domain: ${filename} ${name}`);
              expect(name, filename).toBe('zod');
            }
          }
          ts.forEachChild(node, visit);
        };
        visit(source);
      }
    }
  });

  // A directory is not a database file: opening SQLite there fails, so a subprocess that succeeds
  // with this DB_PATH never opened it.
  const unopenableDatabase = { ...process.env, DB_PATH: path.join(serverRoot, 'src', 'domain') };

  it('positive control: opening the database module at that DB_PATH fails', () => {
    const opened = spawnSync(
      process.execPath,
      ['--import', 'tsx', '--input-type=module', '-e', "await import('./src/db/index.ts')"],
      { cwd: serverRoot, env: unopenableDatabase, encoding: 'utf8', timeout: 20000 },
    );
    expect(opened.status).not.toBe(0);
    expect(opened.stderr).toMatch(/directory|SQLITE_CANTOPEN|EISDIR/i);
  }, 25000);

  it('runs normal freshness in a subprocess that cannot open SQLite at DB_PATH', () => {
    const output = execFileSync(
      process.execPath,
      ['--import', 'tsx', '../tools/api-contracts/generate.ts', '--check'],
      { cwd: serverRoot, env: unopenableDatabase, encoding: 'utf8', timeout: 20000 },
    );
    expect(output).toContain('openapi.json: current');
    expect(output).toContain('generated.ts: current');
  }, 25000);
});
