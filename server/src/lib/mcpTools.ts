// The MCP server's tools: each one's advertised name, description and input schema, and the adapter
// that turns a call into REST requests and the answer into a result. Kept out of mcp.ts, which opens a
// stdio transport as a side effect of being loaded, so the tools can be tested without one.
//
// An advertised input shares the API's value kinds (`idSchema` for an id) and says what a caller may
// send; it adds no runtime restriction. A call keeps its raw arguments: the adapters read them as
// they come and forward them, so a value the advertisement doesn't allow is still sent and the REST
// answer decides (CF5). Where the curated tool differs from the REST request it maps to, in what it
// requires, allows null or exposes, `server/tests/contracts/mcpTools.test.ts` names the difference.

import * as z from 'zod';
import { idSchema, optionalReferenceSchema } from '../schemas/common.js';
import { urlPart } from './urlPart.js';

export type ApiCaller = (path: string, options?: RequestInit) => Promise<unknown>;
type Args = Record<string, unknown> | undefined;

/** The one shape every tool answers with: a single text block. */
export const textResult = (text: string) => ({ content: [{ type: 'text' as const, text }] });
/** What a tool call that threw answers with: its message, as an error result. */
export const errorResult = (err: unknown) => ({
  content: [{ type: 'text' as const, text: `Error: ${err instanceof Error ? err.message : String(err)}` }],
  isError: true as const,
});
const jsonText = (value: unknown) => JSON.stringify(value, null, 2);

type McpTool = {
  name: string;
  description: string;
  /** What the tool advertises. A caller's extra properties are allowed, as they are not checked. */
  input: z.ZodObject;
  /** The call as the dispatcher runs it: raw arguments in, a result out, and whatever it throws. */
  call: (args: Args, api: ApiCaller) => Promise<ReturnType<typeof textResult>>;
};

// A type given by name (in any case) or by ID is looked up among the item types, since the REST request
// takes only the ID. An exact ID wins over a name, so a type named another type's ID never shadows it. This
// is a domain adaptation, not a casing or a mapping convention.
async function resolveItemType(api: ApiCaller, type: unknown): Promise<string> {
  const itemTypes = (await api('/item-types')) as Array<{ id: string; name: string }>;
  const match =
    itemTypes.find(t => t.id === type) ?? itemTypes.find(t => t.name.toLowerCase() === String(type).toLowerCase());
  if (!match) {
    const availableNames = itemTypes.map(t => t.name).join(', ');
    throw new Error(`Unknown item type: "${type}". Available: ${availableNames}`);
  }
  return match.id;
}

const itemId = idSchema.describe('The item ID');

export const mcpTools: McpTool[] = [
  {
    name: 'list_projects',
    description: 'List all projects (flat list; use parentId to reconstruct the hierarchy)',
    input: z.looseObject({}),
    call: async (_args, api) => textResult(jsonText(await api('/projects'))),
  },
  {
    name: 'list_workflows',
    description: 'List all workflows, optionally filtered by project',
    input: z.looseObject({
      project_id: idSchema.optional().describe('Optional — filter to workflows belonging to this project'),
    }),
    call: async (args, api) => {
      // Whatever is named is forwarded, `''` and `0` included, and the API decides what a filter matches: it
      // reads an empty one as no filter, and `0` as a project that doesn't exist.
      const filter = args?.project_id;
      const qs = filter === undefined || filter === null ? '' : `?projectId=${urlPart(filter)}`;
      return textResult(jsonText(await api(`/workflows${qs}`)));
    },
  },
  {
    name: 'get_workflow',
    description: 'Get a workflow with all its workphases and items',
    input: z.looseObject({ workflow_id: idSchema.describe('The workflow ID') }),
    call: async (args, api) => textResult(jsonText(await api(`/workflows/${urlPart(args!.workflow_id)}`))),
  },
  {
    name: 'get_item',
    description:
      'Get full details of an item including description, children, activity log, and which workflow it belongs to',
    input: z.looseObject({ item_id: itemId }),
    call: async (args, api) => textResult(jsonText(await api(`/items/${urlPart(args!.item_id)}`))),
  },
  {
    name: 'create_item',
    description: 'Create a new item, optionally placing it in a workflow workphase',
    input: z.looseObject({
      title: z.string().describe('Item title'),
      project_id: optionalReferenceSchema.describe(
        "Project this item belongs to. Optional if parent_id is given (the parent's project is inherited).",
      ),
      workphase_id: optionalReferenceSchema.describe(
        "Workphase to place the item in. Optional — omit to leave a top-level item unsorted. An attached child takes its parent's workphase, so omit this or name the parent's: any other is refused. A detached child (is_attached false) that omits it takes the workphase its parent is shown in; if that has none, the create is refused. A workphase of a workflow the project doesn't use is refused.",
      ),
      type: z
        .string()
        .nullable()
        .optional()
        .describe('Item type name (e.g. "Epic", "Story", "Task") or UUID. Optional.'),
      description: z.string().nullable().optional().describe('Optional item description'),
      parent_id: optionalReferenceSchema.describe('Optional parent item ID'),
      is_attached: z
        .boolean()
        .optional()
        .describe(
          "Whether this item moves with its parent between workphases. Only a child can be attached: with parent_id it defaults to true, and without parent_id true is refused. An attached child is placed in the parent's current workphase.",
        ),
    }),
    call: async (args, api) => {
      // A name or ID is looked up. An empty type is forwarded as it is, so the API's refusal reaches the agent.
      const requested = args!.type;
      const lookedUp = requested !== undefined && requested !== null && requested !== '';
      const resolvedType = lookedUp ? await resolveItemType(api, requested) : (requested ?? null);
      const item = await api('/items', {
        method: 'POST',
        body: JSON.stringify({
          title: args!.title,
          type: resolvedType,
          projectId: args!.project_id,
          workphaseId: args!.workphase_id,
          description: args!.description,
          parentId: args!.parent_id,
          isAttached: args!.is_attached,
        }),
      });
      return textResult(`Created item: ${jsonText(item)}`);
    },
  },
  {
    name: 'update_item',
    description:
      "Update an item's title, description, parent, and/or attach state. Reparenting or attaching an item that ends up attached to its parent moves it (and its own attached descendants) into the parent's current workphase. A reparent that omits is_attached keeps the item's state, so a top-level item becomes a detached child; pass is_attached true to attach it. Detaching an attached item, or making it top-level, leaves it in the workphase it was shown in; if the Free ancestor it is shown with has none, file that ancestor into a workphase first (move_item). A reparent into a project on a different workflow is refused when the moved subtree would hold a Free item (a detached item, or the item itself left detached): attach the item to its new parent, with no detached descendants, or reparent within its own workflow.",
    input: z.looseObject({
      item_id: itemId,
      title: z.string().optional().describe('New title'),
      description: z.string().nullable().optional().describe('New description, or null to clear it'),
      parent_id: optionalReferenceSchema.describe(
        'New parent item ID, or null to make it top-level. Rejected if it would create a cycle.',
      ),
      is_attached: z
        .boolean()
        .optional()
        .describe(
          'Whether this item moves with its parent between workphases. Only a child can be attached: true on an item with no parent, and no parent_id in the same call, is refused.',
        ),
    }),
    call: async (args, api) => {
      // Only the fields the call names are sent: one left out keeps its value, and null is a value.
      const updates: Record<string, unknown> = {};
      if (args!.title !== undefined) updates.title = args!.title;
      if (args!.description !== undefined) updates.description = args!.description;
      if (args!.parent_id !== undefined) updates.parentId = args!.parent_id;
      if (args!.is_attached !== undefined) updates.isAttached = args!.is_attached;
      const item = await api(`/items/${urlPart(args!.item_id)}`, { method: 'PUT', body: JSON.stringify(updates) });
      return textResult(`Updated item: ${jsonText(item)}`);
    },
  },
  {
    name: 'move_item',
    description:
      "Move an item to a different workphase in its workflow. The workphase must belong to the workflow its project uses. An attached item takes its parent's workphase, so move its parent instead.",
    input: z.looseObject({ item_id: itemId, workphase_id: idSchema.nullable().describe('Target workphase ID') }),
    call: async (args, api) => {
      await api(`/items/${urlPart(args!.item_id)}/move`, {
        method: 'PATCH',
        body: JSON.stringify({ workphaseId: args!.workphase_id }),
      });
      return textResult(`Moved item ${args!.item_id} to workphase ${args!.workphase_id}`);
    },
  },
  {
    name: 'add_item_comment',
    description: "Add a comment or note to an item's activity log",
    input: z.looseObject({ item_id: itemId, content: z.string().describe('Comment text') }),
    call: async (args, api) => {
      await api(`/items/${urlPart(args!.item_id)}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: args!.content }),
      });
      return textResult(`Comment added to item ${args!.item_id}`);
    },
  },
];

/**
 * A tool's advertised input as JSON Schema: its properties and what it requires. The unknown-property
 * policy stays open, as it was when each schema was written out by hand, so it is not advertised.
 */
export function mcpInputSchema(tool: McpTool) {
  const { $schema, additionalProperties, ...schema } = z.toJSONSchema(tool.input, { io: 'input' });
  void $schema;
  void additionalProperties;
  return { ...schema, required: schema.required ?? [] };
}

/** What the server lists: every tool's name, description and input schema, in order. */
export const advertisedTools = () =>
  mcpTools.map(tool => ({ name: tool.name, description: tool.description, inputSchema: mcpInputSchema(tool) }));

/** The call itself, throwing what the adapter throws, an unadvertised name included. */
export async function callMcpTool(name: string, args: Args, api: ApiCaller) {
  const tool = mcpTools.find(candidate => candidate.name === name);
  if (!tool) throw new Error(`Unknown tool: ${name}`);
  return tool.call(args, api);
}

/** The call as the server delivers it: the result, or the error result of whatever was thrown. */
export async function deliverMcpCall(name: string, args: Args, api: ApiCaller) {
  try {
    return await callMcpTool(name, args, api);
  } catch (err) {
    return errorResult(err);
  }
}
