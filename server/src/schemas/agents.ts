// Agent wire contracts: the serialized row and the routes' requests.
//
// A create and an edit check a surface through its schema (`common.ts::parseField`): a create after its
// three required fields, an edit only when it names one, since both routes read a missing or empty value
// by truthiness first. A name, a project and the two optional texts are `z.unknown()`: the routes read
// them by truthiness or `??` and store them as they come, so the document claims no type they don't
// enforce.

import * as z from 'zod';
import { agentSurfaces } from '../domain/agents.js';
import { idSchema, timestampSchema } from './common.js';

export const agentSurfaceSchema = z.enum(agentSurfaces);

// A row's surface is a string, not the enum: an edit stores the empty string a create refuses.
export const agentSchema = z.strictObject({
  id: idSchema,
  name: z.string(),
  notes: z.string().nullable(),
  claudeProjectId: z.string(),
  surface: z.string(),
  repoPath: z.string().nullable(),
  createdAt: timestampSchema,
  updatedAt: timestampSchema,
});
export const agentListSchema = z.array(agentSchema);

const optionalText = 'A string; an empty one is stored as null.';

// POST /agents.
export const agentCreateSchema = z.looseObject({
  name: z.unknown().describe('Required: a missing or empty name is refused. A string.'),
  claudeProjectId: z.unknown().describe('Required: a missing or empty project is refused. A string.'),
  surface: agentSurfaceSchema.describe('Required: chat, code or cowork.'),
  repoPath: z.unknown().optional().describe(optionalText),
  notes: z.unknown().optional().describe(optionalText),
});

// PUT /agents/:id. A field left out keeps its value; null keeps a name, a project and a surface, and clears
// the two texts.
export const agentUpdateSchema = z.looseObject({
  name: z.unknown().optional().describe('A string. Null keeps the name; an empty one is stored.'),
  claudeProjectId: z.unknown().optional().describe('A string. Null keeps the project; an empty one is stored.'),
  surface: agentSurfaceSchema
    .nullable()
    .optional()
    .describe('Chat, code or cowork. Null keeps the surface; an empty one is stored.'),
  repoPath: z.unknown().optional().describe(`${optionalText} Null clears it.`),
  notes: z.unknown().optional().describe(`${optionalText} Null clears it.`),
});
