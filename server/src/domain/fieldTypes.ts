// The words of a request's type refusals (wiki api-standards §2.1, §2.2), database-free like
// `references.ts`, whose reference messages are this one's string case: a field sent as a JSON type
// other than the one it takes is refused with `<field> must be a <type>`, and a body that isn't an
// object with the one message below.

export type FieldType = 'string' | 'boolean';

// The 400's message for a field of the wrong type. `nullable` names the fields that take `null`.
export function fieldTypeMessage(field: string, type: FieldType, nullable = false): string {
  return `${field} must be a ${type}${nullable ? ' or null' : ''}`;
}

// A required field a request left out, or sent empty: the route's "<field> is required" 400, which comes
// before the field's type is checked. `null` is neither, it is another type (wiki api-standards §2.2).
export const leftOut = (value: unknown): boolean => value === undefined || value === '';

// The 400's message for a body that can't be read as an object: malformed JSON, `null`, none at all, or an
// array, string, number or boolean.
export const OBJECT_BODY_MESSAGE = 'Request body must be a JSON object';
