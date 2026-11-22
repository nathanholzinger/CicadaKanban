// Database-free checks for a reference field, the id of a row another row names: namesARow,
// referenceShapeError and referenceShapeMessage, the text of its 400. A route or a schema runs them
// before any lookup (wiki row-references §1, §2), and the lookup itself,
// `getOrNotFound.ts::existsById`, stays with the database.

import { fieldTypeMessage } from './fieldTypes.js';

// A reference field names a row unless it was left out or is `null` (wiki row-references §2).
export const namesARow = <T>(value: T | null | undefined): value is T => value !== undefined && value !== null;

// The 400's message for a reference field that is not a string, or null when it is one
// (wiki row-references §1). An id is a string: better-sqlite3 throws on binding most other
// values (a 500), and flattens an array to the id it holds, so that would pass `existsById` and
// name a row the request never meant to. `nullable` lets it be `null`, and `optional` lets it be
// left out. A route checks that a required field is present first, with its own message, and
// looks the row up after this.
export function referenceShapeError(
  field: string,
  value: unknown,
  { nullable = false, optional = false }: { nullable?: boolean; optional?: boolean } = {},
): string | null {
  if (typeof value === 'string' || (nullable && value === null) || (optional && value === undefined)) return null;
  return referenceShapeMessage(field, nullable);
}

// The 400's text itself, for a caller that already knows the field failed its shape, such as a
// schema's failure, so that the text has this one source.
export function referenceShapeMessage(field: string, nullable: boolean): string {
  return fieldTypeMessage(field, 'string', nullable);
}
