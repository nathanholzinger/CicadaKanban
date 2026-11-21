// Escapes a value before it's interpolated into a URL path segment or query
// value — kept out of mcp.ts so the escaping logic can be unit-tested
// without importing mcp.ts itself, which opens a stdio
// transport as a side effect of module load. Every id/value interpolated
// into a request path is untrusted tool input; without this, an id
// containing `/`, `?`, or `#` would silently retarget the request to a
// different endpoint. Not a SQL-injection vector (Drizzle parameterizes
// everywhere) — a URL-shape one. A `.` or `..` segment is the same kind of
// retargeting, since encoding leaves it alone and the request path then names the
// collection or its parent (`/workflows/.` lists every workflow), so it is refused
// before any request is made.
export function urlPart(value: unknown): string {
  const text = String(value);
  if (text === '.' || text === '..') throw new Error(`Invalid id "${text}": an id can't be "." or ".."`);
  return encodeURIComponent(text);
}
