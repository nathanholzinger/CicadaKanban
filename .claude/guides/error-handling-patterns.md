# Error Handling Patterns — Audit Checklist

Reference for auditing `server/src/routes/**` and `server/src/index.ts`
(Express 5). It checks two things: that a failure's actual cause reaches
somewhere useful instead of disappearing into a generic 500, and that a
refusal is made with the shared helpers, in the shared order.

What a request answers, and which check runs first, is wiki api-standards;
a reference's rules are wiki row-references §1 and §2. This guide is how the
code applies them, with the implementation rules the wiki's don't settle on
their own. Where the wiki marks a rule Planned, the Coder builds to it, and an
audit holds code to it only once the marker comes off. Until then, the rule it
replaces is in force.

---

## Surfacing the Cause

- [ ] A caught error's message/stack is never discarded — at minimum it's
  logged server-side (`console.error` or equivalent), even when the
  client-facing response stays generic
- [ ] No empty `catch {}` or catch block that swallows the error without
  logging or returning anything

**Worked example — done right:** `server/src/routes/projects.ts`
logs the real error and returns a specific message:
```typescript
} catch (err) {
  console.error('Failed to delete project:', err);
  res.status(500).json({ error: 'Failed to delete project' });
}
```

**Worked example — the backstop:** `server/src/index.ts` registers one
error-handling middleware, after every router. Express 5 forwards a rejected
promise from an async handler to it, and a synchronous throw lands there too,
so a failure no route handles is logged with its cause and answered with the
same payload on every route:
```typescript
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});
```
Two routes keep a try/catch of their own, because each adds what the backstop
can't: `projects.ts`'s delete names what failed (above), and `labels.ts`'s
label assignment answers a duplicate key as the idempotent success it is, and
logs and answers 500 for anything else.

---

## Global Error Handling

- [ ] A single Express error-handling middleware (`(err, req, res, next) =>
  {...}`, registered last in `index.ts`) exists as the backstop — not every
  route re-implementing its own try/catch
- [ ] The backstop stays the last `app.use` in `index.ts`, and logs the error
  before it answers. Error middleware only sees errors from what's registered
  before it, so a router mounted after it escapes it.
- [ ] The backstop passes on the status of an error the JSON parser raised:
  400 for a body it can't read, 413 for one over its size limit
  (wiki api-standards §2.1). Any other error is a 500, whatever status it
  carries.
- [ ] The backstop never sends an error's own message. An unreadable body
  answers `Request body must be a JSON object` (wiki api-standards §2.1), and
  a 500 answers `Internal server error` (wiki api-standards §5). The parser's
  message can quote the request ("Unexpected token…"), and another error's can
  expose the server's internals.

---

## Refusing a Request

A refusal is a 400, a 404 or a 409 with an `error` message
(wiki api-standards §1). These checks are how a route gets there.

- [ ] **Each refusal answers the status the wiki gives it**
  (wiki api-standards §2–§6). A feature's page names any exception of its own.
- [ ] **The body is checked as a whole before anything else**
  (wiki api-standards §2.1, §7). Express 5 leaves `req.body` `undefined` when
  a request has no JSON body, so a route that destructures it first throws a
  TypeError (a 500). A route that gets an array reads no fields off it, so an
  edit becomes an empty one. A top-level JSON `null` never reaches a route:
  the parser refuses it, and the backstop answers it.
- [ ] **Every body field a write reads has its type checked by the field's
  schema** (wiki api-standards §2.2), before it reaches a lookup or the
  database: `lib/parseRequest.ts::parseRequest` for a body parsed whole, or
  `schemas/common.ts::parseField` and `parseReferenceField` for one parsed a
  field at a time. A field read straight off `req.body`, or whose schema is
  `z.unknown()`, lets a wrong type through to better-sqlite3, which stores a
  number as text with a decimal point (`7` becomes `"7.0"`), flattens a
  one-item array to the value it holds, and throws on an object.
- [ ] **A route hands `lib/` the parsed value, never a field off `req.body`.**
  A helper that reads the raw field skips the route's type check. It matters
  most where a field goes straight into shared logic, such as an attach flag
  into the hierarchy primitive, or a column's range ends into the range check.
- [ ] **Truthiness isn't a type check.** `if (!title)` passes `7` and `["a"]`,
  and `Boolean(flag)` or `flag ? 1 : 0` reads `"false"` as true. A wrong type
  is refused, never converted (wiki api-standards §2.2).
- [ ] **`null` is accepted only where the field takes it**
  (wiki api-standards §2.2). On an edit, `value ?? stored` quietly reads
  `null` as "left out". Where the field isn't nullable, `null` is a wrong type.
- [ ] **A type refusal's message comes from one shared source,** never written
  inline. A reference's is `domain/references.ts`'s (`<field> must be a
  string`, or `… or null`), and every other type's takes the same form
  (wiki api-standards §2.2).
- [ ] **A 404 is for an id in the path** (wiki api-standards §3).
  `lib/getOrNotFound.ts::getByIdOrNotFound` answers 404, so it looks up only
  the path's target or its owner. A reference in the body is looked up with
  `existsById` and refused with a 400 (wiki api-standards §2.4).
- [ ] **The order is wiki api-standards §7's.** `parseField` exists so that a
  field's type check keeps its place among the route's row lookups.
- [ ] **Every check runs before the first write,** since a refusal writes
  nothing (wiki api-standards §1). Inside `db.transaction()`, a `refuse` that
  follows a write doesn't undo it: the transaction commits when its callback
  returns. So the checks come before the transaction opens, as the hierarchy
  primitive's `validateHierarchyRequest`, then `applyHierarchyRequest`, does.

---

## Route Error Responses

- [ ] Every error answer is a JSON body with an `error` message, plus any
  field a feature's wiki page adds, such as the column a refusal names
  (wiki boards-columns-unsorted §6)
- [ ] A route-level try/catch is worth keeping when it adds a message more
  specific than the global handler could produce (e.g. "Failed to delete
  project" vs. a generic "Something went wrong")

---

## Negative-Path Coverage

For each route or mutation reviewed, ask: is there an identifiable answer to
"what happens when this fails" — not "were tests written for it first," just
whether the failure mode was considered at all.

- [ ] Missing record (id doesn't exist) — does the route respond meaningfully,
  or does it 500 on a null dereference?
- [ ] Invalid input (wrong type, missing required field) — handled before it
  reaches a DB call that would fail more confusingly?
- [ ] Constraint violation (unique/FK) — does the failure surface as
  something a caller could act on, or as an opaque 500?
- [ ] If none of the above were considered for a given route, that's a
  **Watch List** finding, not automatically **Fix Now** — this app is
  single-user and low-stakes; prioritize routes that are actually reachable
  with bad input: the UI's forms, and the routes the MCP tools call, which
  forward an agent's arguments unchecked
