// A placement's request fields, shared by an item's and a project's move and create: `anchorId` and
// `side`, each taking null as left out, since a placement has a none (wiki api-standards §2.2). A side
// places with or without an anchor, and an anchor needs a side (wiki positioning §2). Each entity's
// schemas describe the two fields in their own words; the shapes, the messages, the move's intent
// branches and the parse to the domain `Placement` are here.

import * as z from 'zod';
import type { Placement, Side } from '../domain/positioning.js';
import { fieldTypeMessage } from '../domain/fieldTypes.js';
import { optionalReferenceSchema, parseField, parseReferenceField, sideSchema } from './common.js';

export const anchorFieldSchema = optionalReferenceSchema;
export const sideFieldSchema = sideSchema.nullable().optional();

// A string that's neither side is refused by naming the two; any other type by the shared type message.
export const sideError = (value: unknown) =>
  typeof value === 'string' ? "side must be 'before' or 'after'" : fieldTypeMessage('side', 'string', true);
const ANCHOR_WITHOUT_SIDE_ERROR = "side must be 'before' or 'after' when anchorId is given";

// The refusal of an anchor named without a side, or null when there's none to refuse: a named anchor
// needs a side, and none is taken by default (wiki positioning §2). Every parse of a placement returns it.
export function anchorWithoutSideError({
  anchorId,
  side,
}: {
  anchorId?: string | null;
  side?: unknown;
}): string | null {
  return anchorId != null && side == null ? ANCHOR_WITHOUT_SIDE_ERROR : null;
}

// A placement's domain form, null read as left out. An anchor without a side has been refused before this.
export function toPlacement(anchorId: string | null | undefined, side: Side | null | undefined): Placement {
  return side == null ? {} : { anchorId: anchorId ?? undefined, side };
}

// A placement's field names one only when it holds something other than null: every JSON value but null,
// as a union of types, since the contract document can't carry a refinement.
const presentValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.unknown()),
  z.record(z.string(), z.unknown()),
]);
// The branches of a move's intent union that a placement satisfies: a non-null `anchorId` or `side`.
export const placementIntentBranches = [
  z.looseObject({ anchorId: presentValueSchema }),
  z.looseObject({ side: presentValueSchema }),
] as const;
// The refusal of a move that names none of its value fields and no placement. A list of several fields
// takes a comma before "and/or".
export function intentRequiredError(valueFields: readonly string[]): string {
  const values = valueFields.join(', ') + (valueFields.length > 1 ? ',' : '');
  return `${values} and/or side (with or without anchorId) required`;
}
// A move's anchor, when one is named, comes with a side.
export const anchorNeedsSideSchema = z.union([
  z.looseObject({ anchorId: z.null().optional() }),
  z.looseObject({ anchorId: z.unknown(), side: sideSchema }),
]);

const placementFieldsSchema = z.looseObject({ anchorId: anchorFieldSchema, side: sideFieldSchema });

// A create's placement, its two fields read one at a time: the anchor's type, the side's, then an anchor
// without a side. Whether the anchor can place the new entry is the create's own check, against the
// scope its other fields settle.
export function parsePlacement(body: { anchorId?: unknown; side?: unknown }): { error: string } | Placement {
  const anchorField = parseReferenceField(placementFieldsSchema, 'anchorId', body.anchorId);
  if ('error' in anchorField) return anchorField;
  const sideField = parseField(placementFieldsSchema, 'side', body.side, sideError(body.side));
  if ('error' in sideField) return sideField;
  const fields = { anchorId: anchorField.value, side: sideField.value };
  const anchorError = anchorWithoutSideError(fields);
  if (anchorError) return { error: anchorError };
  return toPlacement(fields.anchorId, fields.side);
}
