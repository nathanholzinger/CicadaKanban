// The MCP server's tools: each one's advertised name, description and input schema, and the adapter
// that turns a call into REST requests and the answer into a result. Kept out of mcp.ts, which opens a
// stdio transport as a side effect of being loaded, so the tools can be tested without one.
//
// An advertised input shares the API's value kinds (`idSchema` for an id) and says what a caller may
// send; it adds no runtime restriction. A call keeps its raw arguments: the adapters read them as
// they come and forward them, so a value the advertisement doesn't allow is still sent and the REST
// answer decides: the route refuses what it can't take, with a message the caller sees. Where the
// curated tool differs from the REST request it maps to, in what it requires, allows null or exposes,
// `server/tests/contracts/mcpTools.test.ts` names the difference.

import * as z from 'zod';
import { idSchema, optionalReferenceSchema } from '../schemas/common.js';
import {
  anchorIdSchema,
  hierarchyValueFields,
  itemStatusSchema,
  placementSideSchema,
  trackingModeSchema,
} from '../schemas/items.js';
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
async function resolveItemType(api: ApiCaller, type: string): Promise<string> {
  const itemTypes = (await api('/item-types')) as Array<{ id: string; name: string }>;
  const match = itemTypes.find(t => t.id === type) ?? itemTypes.find(t => t.name.toLowerCase() === type.toLowerCase());
  if (!match) {
    const availableNames = itemTypes.map(t => t.name).join(', ');
    throw new Error(`Unknown item type: "${type}". Available: ${availableNames}`);
  }
  return match.id;
}

// The hierarchy values a call names, keyed by their REST fields. Each one's tool argument is its field's
// name in snake_case (`workphase_id` for `workphaseId`), and one the call leaves out isn't sent.
function hierarchyValuesOf(args: Args): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const field of hierarchyValueFields) {
    const value = args?.[field.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)];
    if (value !== undefined) values[field] = value;
  }
  return values;
}

const itemId = idSchema.describe('The item ID');
// Where create_item and move_item place the item: the REST request's own fields, described for the tool.
// Null names none, as leaving it out does.
const placementAnchor = anchorIdSchema.describe('The item to place this one beside. Needs side.');
const placementSide = placementSideSchema.describe(
  "before or after: which side of anchor_id, or with no anchor_id, the start or end of the item's whole order.",
);
// What a write does with an item's saved Tracking choice (wiki item-status §3.4, §4.7), said once for
// update_item and move_item.
const trackingChange = trackingModeSchema
  .optional()
  .describe(
    "quick or workflow: the item's saved tracking. Left out, it is kept, except that naming a workphase saves workflow. Changed to quick, a Free Active item holds no workphase; changed to workflow, it is filed in its workflow's first workphase, or in the workphase_id this call names. An attached item keeps the choice for when it is detached. quick with a workphase_id is refused, and so is workflow for an item saved as quick whose project uses no workflow with a workphase; workflow for an item already saved as workflow changes nothing and is accepted.",
  );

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
    description: 'Get a workflow with its workphases (their IDs and order). Its items are list_workflow_items.',
    input: z.looseObject({ workflow_id: idSchema.describe('The workflow ID') }),
    call: async (args, api) => textResult(jsonText(await api(`/workflows/${urlPart(args!.workflow_id)}`))),
  },
  {
    name: 'list_workflow_items',
    description:
      "List a workflow's items: every item of every project that uses it, in every status and attached ones included, each with its status and effective status. Unfiltered, and in no promised order.",
    input: z.looseObject({ workflow_id: idSchema.describe('The workflow ID') }),
    call: async (args, api) => textResult(jsonText(await api(`/workflows/${urlPart(args!.workflow_id)}/items`))),
  },
  {
    name: 'get_item',
    description:
      'Get full details of an item including description, children, activity log, its status and effective status, and effectiveWorkflowId: the workflow its project uses, or null when it has no project or its project uses none',
    input: z.looseObject({ item_id: itemId }),
    call: async (args, api) => textResult(jsonText(await api(`/items/${urlPart(args!.item_id)}`))),
  },
  {
    name: 'create_item',
    description:
      "Create a new item. With no status and no workphase it is a Backlog item. Naming a workphase makes it Active there, and status active alone starts it at its workflow's first workphase, or with tracking_mode quick in none. With no side it goes at the end of its order; a side places it beside anchor_id, or with no anchor_id at the start or end of its whole order. A Done item, or one whose project uses no workflow, holds no place in an order, unless it is an attached child, so a placement for it is refused.",
    input: z.looseObject({
      title: z.string().describe('Item title'),
      project_id: optionalReferenceSchema.describe(
        "Project this item belongs to. Optional: with parent_id the parent's project is inherited, and with neither the item has no project.",
      ),
      workphase_id: optionalReferenceSchema.describe(
        "Workphase to place the item in, which makes it Active there. Optional. An attached child holds no workphase, so naming one is refused. A detached child takes none from its parent. A workphase of a workflow the project doesn't use, or for an item whose project uses none, is refused, as is one with a status other than active.",
      ),
      status: itemStatusSchema
        .optional()
        .describe(
          'backlog, active or done. Optional: left out, the item is Backlog, or Active when it names a workphase.',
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
          "Whether this item follows its parent's status. Only a child can be attached: with parent_id it defaults to true, and without parent_id true is refused. An attached child holds no workphase.",
        ),
      tracking_mode: trackingModeSchema
        .optional()
        .describe(
          "quick or workflow: how the item is tracked once it is Free. Optional: left out, it is saved as workflow when its project uses a workflow with a workphase, and as quick otherwise, or with no project. An Active quick item holds no workphase. quick with a workphase_id is refused, and so is workflow when the item's project uses no workflow with a workphase.",
        ),
      anchor_id: placementAnchor,
      side: placementSide,
    }),
    call: async (args, api) => {
      // A name or ID is looked up. Anything else is forwarded as it is, so the API's refusal reaches the agent,
      // except that a type left out goes as null.
      const requested = args!.type;
      const resolvedType =
        typeof requested === 'string' && requested !== '' ? await resolveItemType(api, requested) : (requested ?? null);
      const item = await api('/items', {
        method: 'POST',
        body: JSON.stringify({
          title: args!.title,
          type: resolvedType,
          projectId: args!.project_id,
          description: args!.description,
          ...hierarchyValuesOf(args),
          anchorId: args!.anchor_id,
          side: args!.side,
        }),
      });
      return textResult(`Created item: ${jsonText(item)}`);
    },
  },
  {
    name: 'update_item',
    description:
      "Update an item's title, description, parent, attach state, status, tracking and/or workphase. Attaching an item clears its workphase and leaves its own status as it was. A reparent that omits is_attached keeps the item's state, so a top-level item becomes a detached child; pass is_attached true to attach it. Detaching an attached item, or making it top-level, leaves it with its own status; if that is active it is filed in the workphase it was shown in, when that belongs to its workflow, and in the workflow's first workphase otherwise, or in the workphase_id this call names; saved as quick, it holds none. Naming a workphase makes a Free item Active there, and a workphase with a backlog or done status is refused. A reparent into a project on a different workflow is refused when the moved subtree would hold a Free item (a detached item, or the item itself left detached): attach the item to its new parent, with no detached descendants, or reparent within its own workflow.",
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
          "Whether this item follows its parent's status. Only a child can be attached: true on an item with no parent, and no parent_id in the same call, is refused.",
        ),
      status: itemStatusSchema
        .optional()
        .describe('New status: backlog, active or done. Leaving Active clears the workphase.'),
      workphase_id: optionalReferenceSchema.describe(
        'Workphase to file the item in, which makes a Free item Active there; null names none. Refused for an item that stays attached, and with a status of backlog or done.',
      ),
      tracking_mode: trackingChange,
    }),
    call: async (args, api) => {
      // Only the fields the call names are sent: one left out keeps its value, and null is a value.
      const updates: Record<string, unknown> = hierarchyValuesOf(args);
      if (args!.title !== undefined) updates.title = args!.title;
      if (args!.description !== undefined) updates.description = args!.description;
      const item = await api(`/items/${urlPart(args!.item_id)}`, { method: 'PUT', body: JSON.stringify(updates) });
      return textResult(`Updated item: ${jsonText(item)}`);
    },
  },
  {
    name: 'move_item',
    description:
      "Place an item next to another (anchor_id with side), or at the start or end of its whole order (side alone), optionally changing its values in the same write: a workphase, a status or its tracking. Naming a workphase makes a Free item Active there, and it must belong to the workflow the item's project uses. An attached item holds no workphase. A move may name only a status, or only a tracking. To change an item's parent or attach state, use update_item.",
    input: z.looseObject({
      item_id: itemId,
      workphase_id: optionalReferenceSchema.describe('Target workphase ID; null names none.'),
      status: itemStatusSchema.optional().describe('Target status: backlog, active or done.'),
      tracking_mode: trackingChange,
      anchor_id: placementAnchor,
      side: placementSide,
    }),
    call: async (args, api) => {
      const path = `/items/${urlPart(args!.item_id)}/move`;
      // Only the fields the call names are sent, so a move names exactly what the caller asked for.
      const body: Record<string, unknown> = {};
      if (args!.workphase_id !== undefined) body.workphaseId = args!.workphase_id;
      if (args!.status !== undefined) body.status = args!.status;
      if (args!.tracking_mode !== undefined) body.trackingMode = args!.tracking_mode;
      if (args!.anchor_id !== undefined) body.anchorId = args!.anchor_id;
      if (args!.side !== undefined) body.side = args!.side;
      const item = await api(path, { method: 'PATCH', body: JSON.stringify(body) });
      return textResult(`Moved item: ${jsonText(item)}`);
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
