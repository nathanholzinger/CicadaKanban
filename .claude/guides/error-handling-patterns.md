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
same payload on every route. The one exception is a refusal from the JSON
parser, which runs before every route: `lib/requestBody.ts::bodyParserRefusal`
recognizes it, and the backstop answers it with the parser's own status,
unlogged, since the fault is the caller's (wiki api-standards §2.1):
```typescript
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  const refusal = bodyParserRefusal(err);
  if (refusal) {
    res.status(refusal.status).json({ error: refusal.error });
    return;
  }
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
- [ ] The backstop stays the last `app.use` in `index.ts`, and logs any error
  it answers with a 500 before it answers. Error middleware only sees errors
  from what's registered before it, so a router mounted after it escapes it.
- [ ] The backstop passes on the status of a refusal the JSON parser raised,
  through `lib/requestBody.ts::bodyParserRefusal`: 400 for a body it can't
  read, 413 for one over its size limit (wiki api-standards §2.1), and 415 for
  a charset or encoding it doesn't support. Any other error is a 500, whatever
  status it carries.
- [ ] The backstop answers a refusal with a message written for the caller.
  Where the wiki gives the message, it's the wiki's: `Request body must be a
  JSON object` for a body the parser can't read (wiki api-standards §2.1). An
  oversize body answers `Request body is too large`. Any other refusal the
  parser raises keeps the parser's own message, which is written for the
  caller (http-errors marks every 4xx it creates as safe to send). Which
  message a 500 sends, a generic one or the error's own, isn't settled, so an
  audit flags neither. The backstop sends `Internal server error`.

---

## Refusing a Request

A refusal is a 400, a 404 or a 409 with an `error` message
(wiki api-standards §1). These checks are how a route gets there.

- [ ] **Each refusal answers the status the wiki gives it**
  (wiki api-standards §2–§6). A feature's page names any exception of its own.
- [ ] **The body is checked as a whole before anything else**
  (wiki api-standards §2.1, §7): `lib/requestBody.ts::requireObjectBody` is
  the first handler of every operation that takes a body, ahead of the path's
  row lookup. Express 5 leaves `req.body` `undefined` when a request has no
  JSON body, so a route that destructures it first throws a TypeError (a 500).
  A route that gets an array reads no fields off it, so an edit becomes an
  empty one. Any other body that isn't an object (JSON `null`, a string, a
  number or a boolean) never reaches a route: the parser's strict mode refuses
  it, and the backstop answers it.
- [ ] **Every body field a write reads has its type checked by the field's
  schema** (wiki api-standards §2.2), before it reaches a lookup or the
  database. The field is `schemas/common.ts`'s `stringField`,
  `nullableStringField` or `booleanField`, or a reference schema, and the
  route reads it with the same file's `parseTypedField`, with
  `parseReferenceField` for a reference, or with `parseField` where the route
  words the message itself (`lib/parseRequest.ts::parseRequest` parses an
  input whole). A field read straight off `req.body`, or whose schema is
  `z.unknown()`, lets a wrong type through to better-sqlite3, which stores a
  number as text with a decimal point (`7` becomes `"7.0"`), flattens a
  one-item array to the value it holds, and throws on an object.
  `attachments.metadata` takes any JSON value, so it stays open on purpose.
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
  A required field that's left out keeps its route's "is required" message,
  but `null` isn't left out, so it gets the type message
  (`domain/fieldTypes.ts::leftOut` draws that line).
- [ ] **A type refusal's message comes from one shared source,** never written
  inline: `domain/fieldTypes.ts::fieldTypeMessage` (`<field> must be a
  string`, `… a boolean`, `… or null`), which the typed fields in
  `schemas/common.ts` carry, and through which `domain/references.ts` words a
  reference's. A body that isn't an object gets the same file's
  `OBJECT_BODY_MESSAGE` (wiki api-standards §2.1, §2.2).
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
