// Agent wire contracts: the serialized row and the routes' requests.
//
// A create and an edit read their fields through their schemas (`common.ts::parseTypedField`): a create
// after its three required fields are present, an edit when it names one (a surface it leaves empty is
// stored, as it was). A name, a project and a surface are strings and the two optional texts strings or
// null, refused when sent as anything else (wiki api-standards §2.2).

import * as z from 'zod';
import { agentSurfaces } from '../domain/agents.js';
import { fieldTypeMessage } from '../domain/fieldTypes.js';
import { idSchema, nullableStringField, stringField, timestampSchema } from './common.js';

// A surface that isn't one of the three is refused with the list; one that isn't a string, as a field of the
// wrong type is.
export const surfaceMessage = 'surface must be chat, code, or cowork';
export const agentSurfaceSchema = z.enum(agentSurfaces, {
  error: issue => (typeof issue.input === 'string' ? surfaceMessage : fieldTypeMessage('surface', 'string')),
});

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

const optionalText = 'A string or null; an empty one is stored as null.';
const requiredMissing = 'name, claudeProjectId, and surface are required';

// POST /agents.
export const agentCreateSchema = z.looseObject({
  name: stringField('name', requiredMissing).describe('Required: a missing or empty name is refused. A string.'),
  claudeProjectId: stringField('claudeProjectId', requiredMissing).describe(
    'Required: a missing or empty project is refused. A string.',
  ),
  surface: agentSurfaceSchema.describe('Required: chat, code or cowork.'),
  repoPath: nullableStringField('repoPath').optional().describe(optionalText),
  notes: nullableStringField('notes').optional().describe(optionalText),
});

// PUT /agents/:id. A field left out keeps its value; null clears the two texts.
export const agentUpdateSchema = z.looseObject({
  name: stringField('name').optional().describe('A string; an empty one is stored.'),
  claudeProjectId: stringField('claudeProjectId').optional().describe('A string; an empty one is stored.'),
  surface: agentSurfaceSchema.optional().describe('Chat, code or cowork; an empty one is stored.'),
  repoPath: nullableStringField('repoPath').optional().describe(`${optionalText} Null clears it.`),
  notes: nullableStringField('notes').optional().describe(`${optionalText} Null clears it.`),
});
