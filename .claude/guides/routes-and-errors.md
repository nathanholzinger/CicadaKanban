# Routes and Errors

The rules for judging a route and how it fails: `server/src/routes/**`, `server/src/index.ts`, and the request helpers they share (`lib/requestBody.ts`, `lib/parseRequest.ts`, `schemas/common.ts`, `domain/fieldTypes.ts`). Express 5. They hold two things: a failure's cause reaches somewhere useful instead of disappearing into a generic 500, and a refusal is made with the shared helpers, in the shared order. Each rule's labeled lines say what each tier does with it (`.claude/guides/documentation-standards.md`, "Domain guides").

What a request answers, and which check runs first, is wiki api-standards; a reference's rules are wiki row-references §1 and §2. This guide is how the code applies them, with the implementation rules the wiki's don't settle on their own. A rule the wiki marks Planned follows `.claude/guides/documentation-standards.md`, "The Planned marker".

## Failures

**A caught error's cause is never discarded.** At minimum it's logged server-side (`console.error`), even when the client's answer stays generic. No empty `catch {}`, and no catch that swallows the error without logging it or answering.
- **Write:** log the error before answering, as `routes/projects.ts`'s delete does (`console.error('Failed to delete project:', err)`, then a 500 that names what failed).
- **Review:** a catch the diff adds that drops the error.

**The backstop is one error-handling middleware, the last `app.use` in `src/index.ts`.** Express 5 forwards a rejected promise from an async handler to it, and a synchronous throw lands there too, so a failure no route handles is logged with its cause and answered with the same payload on every route. Error middleware sees only errors from what's registered before it, so a router mounted after it escapes it.
- **It logs any error it answers with a 500, before it answers,** and sends `Internal server error`. Which message a 500 should send, a generic one or the error's own, isn't settled, so an audit flags neither.
- **It passes on the status of a refusal the JSON parser raised.** The parser runs before every route, and `lib/requestBody.ts::bodyParserRefusal` recognizes its refusals: 400 for a body it can't read, 413 for one over its size limit (wiki api-standards §2.1), and 415 for a charset or encoding it doesn't support. These go unlogged, since the fault is the caller's. Any other error is a 500, whatever status it carries.
- **A parser refusal's message is written for the caller:** `Request body must be a JSON object` for a body it can't read (wiki api-standards §2.1), `Request body is too large` for an oversize one, and the parser's own message for any other (http-errors marks every 4xx it creates as safe to send).
- **Write:** mount a new router before the backstop, and let a failure the route can't add to reach it.
- **Review:** a router mounted after the backstop, or a change to what it logs or answers.
- **Audit (correctness):** a backstop that isn't last, doesn't log before a 500, or answers a parser refusal with the wrong status or message.

**A route keeps a try/catch of its own only when it adds what the backstop can't,** as `projects.ts`'s delete does by naming what failed, and `labels.ts`'s label assignment does by answering a duplicate key as the idempotent success it is, while it logs and answers 500 for anything else.
- **Write:** otherwise, let the error reach the backstop.
- **Review:** a try/catch the diff adds that only logs and answers 500.

**An unconsidered failure path in a route is Watch List.** The correctness pass asks of every mutation, in any file, whether its failures were considered: a missing record, invalid input, a constraint violation, and a caught error that's never logged (`.claude/agents/auditor-correctness-security.md`, "Graceful failure").
- **Audit (correctness):** a route with no answer to one of these is Watch List, not automatically Fix Now, since this app is single-user and low-stakes. Look first at the routes bad input can reach: the UI's forms, and the routes the MCP tools call, which forward an agent's arguments unchecked.

## Refusing a request

A refusal is a 400, a 404 or a 409 with an `error` message (wiki api-standards §1). The rules below are how a route gets there. For each of them:
- **Write:** follow it.
- **Review:** a breach in the diff.
- **Audit (correctness):** a breach anywhere in scope. The shared-message rule is **Audit (drift)** instead.

The rules:
- **Each refusal answers the status the wiki gives it** (wiki api-standards §2–§6). A feature's page names any exception of its own.
- **The body is checked as a whole before anything else** (wiki api-standards §2.1, §7): `lib/requestBody.ts::requireObjectBody` is the first handler of every operation that takes a body, ahead of the path's row lookup. Express 5 leaves `req.body` `undefined` when a request has no JSON body, so a route that destructures it first throws a TypeError (a 500). A route that gets an array reads no fields off it, so an edit becomes an empty one. Any other body that isn't an object (JSON `null`, a string, a number or a boolean) never reaches a route: the parser's strict mode refuses it, and the backstop answers it.
- **Every body field a write reads has its type checked by the field's schema** (wiki api-standards §2.2), before it reaches a lookup or the database. The field is `schemas/common.ts`'s `stringField`, `nullableStringField` or `booleanField`, or a reference schema, and the route reads it with the same file's `parseTypedField`, with `parseReferenceField` for a reference, or with `parseField` where the route words the message itself (`lib/parseRequest.ts::parseRequest` parses an input whole). A field read straight off `req.body`, or whose schema is `z.unknown()`, lets a wrong type through to better-sqlite3, which stores a number as text with a decimal point (`7` becomes `"7.0"`), flattens a one-item array to the value it holds, and throws on an object. `attachments.metadata` takes any JSON value, so it stays open on purpose.
- **A route hands `lib/` the parsed value, never a field off `req.body`.** A helper that reads the raw field skips the route's type check. It matters most where a field goes straight into shared logic, such as an attach flag into the hierarchy primitive, or a column's range ends into the range check.
- **Truthiness isn't a type check.** `if (!title)` passes `7` and `["a"]`, and `Boolean(flag)` or `flag ? 1 : 0` reads `"false"` as true. A wrong type is refused, never converted (wiki api-standards §2.2).
- **`null` is accepted only where the field takes it** (wiki api-standards §2.2). On an edit, `value ?? stored` quietly reads `null` as "left out". Where the field isn't nullable, `null` is a wrong type. A required field that's left out keeps its route's "is required" message, but `null` isn't left out, so it gets the type message (`domain/fieldTypes.ts::leftOut` draws that line).
- **A type refusal's message comes from one shared source,** never written inline: `domain/fieldTypes.ts::fieldTypeMessage` (`<field> must be a string`, `… a boolean`, `… or null`), which the typed fields in `schemas/common.ts` carry, and through which `domain/references.ts` words a reference's. A body that isn't an object gets the same file's `OBJECT_BODY_MESSAGE` (wiki api-standards §2.1, §2.2).
- **A 404 is for an id in the path** (wiki api-standards §3). `lib/getOrNotFound.ts::getByIdOrNotFound` answers 404, so it looks up only the path's target or its owner. A reference in the body is looked up with `existsById` and refused with a 400 (wiki api-standards §2.4).
- **The order is wiki api-standards §7's.** `parseField` exists so that a field's type check keeps its place among the route's row lookups.
- **Every check runs before the first write,** since a refusal writes nothing (wiki api-standards §1). A refusal inside a transaction doesn't undo a write before it (`.claude/guides/database.md`), so the checks come before the transaction opens, as the hierarchy primitive's `validateHierarchyRequest`, then `applyHierarchyRequest`, does.

## Error answers

**Every error answer is a JSON body with an `error` message,** plus any field a feature's wiki page adds, such as the column a refusal names (wiki boards-columns-unsorted §6).
- **Write:** answer `{ error }`, with the page's fields.
- **Audit (drift):** an error answer in any other shape.
