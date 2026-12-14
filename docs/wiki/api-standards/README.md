# API Standards — What a Status Says, and Which Check Runs First

**Test suite:** none of its own. Each feature whose writes or reads
follow these rules tests them in its own catalog:
[`../../test-plans/item-attachment/`](../../test-plans/item-attachment/),
[`../../test-plans/item-positioning/`](../../test-plans/item-positioning/),
[`../../test-plans/item-status/`](../../test-plans/item-status/),
[`../../test-plans/project-tree/`](../../test-plans/project-tree/) and
[`../../test-plans/boards-columns-unsorted/`](../../test-plans/boards-columns-unsorted/).

**Related:** [`../row-references/`](../row-references/) §1, §2 (a
reference that names no row, and how a write names none) ·
[`../item-attachment/`](../item-attachment/) §7–§9 (an item's
hierarchy refusals) ·
[`../item-status/`](../item-status/) §3, §4 (an item write's status and
workphase) ·
[`../project-tree/`](../project-tree/) §3, §10 (a project's hierarchy
refusals; a project's one workflow) ·
[`../boards-columns-unsorted/`](../boards-columns-unsorted/) §1, §5, §6,
§8 (a workflow's last board; a column's refusals; a workphase delete's
answer)

This page answers "what does the API's answer to a request say about
what went wrong, and in what order does it find out." Its rules are
shared: every operation applies them, and so does every surface that
reaches the API, such as an MCP tool, which delivers the API's answer
as it is, with one exception: it refuses an id of `.` or `..` before
sending anything, a filter value such as `list_workflows`' `project_id`
included. A feature's page says which of its fields and rules a refusal
is about, and states any answer of its own; it names an exception to
these rules only where it makes one.

---

## 1. The status says where the problem is

**The status of an answer says where the problem lies:**
- **400:** the request can't be honored as sent (§2).
- **404:** a row the request's path names doesn't exist (§3).
- **409:** a well-formed request is blocked by a one-only or last-one
  rule (§4).
- **500:** the server failed, and the caller didn't cause it (§5).
- **204:** the request worked, and there's nothing to report (§6).

The list holds the statuses an operation's own checks answer. The JSON
parser's own refusals, a 413 or a 415 among them, are §2.1's.

**A refusal or a failure answers a JSON body with an `error` message,**
and the message names the field when the problem is a field's. A feature
may add what else a caller acts on, such as the column a refusal names
([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §6).

**A refusal writes nothing.** A request answered with a 400, a 404 or a
409 leaves every row as it was, whichever check refused it.

**Why the status carries it:** a caller that only sees the status can
still tell a request it should fix and send again (400), a row it has
the wrong id for (404), a state it has to change first (409) and a fault
it can't fix (500).

## 2. 400: the request's own content can't be honored

**The problem is in what the request carried.** A 400 is any of these:

### 2.1 The body as a whole

A request to an operation that takes a body is refused when its body is:
- **unreadable:** malformed JSON, or a JSON `null`;
- **missing,** including a request whose Content-Type isn't JSON, which
  leaves no body;
- **not an object,** such as an array.

Each answers `Request body must be a JSON object`. The body is checked
before anything else is (§7), so a request with a bad body is refused
whether or not the row its path names exists.

A body over the server's size limit (100 KB) is refused
with a 413, not a 400. An unreadable body is the parser's 400, and an
oversize one is its 413: the answer passes on the parser's own status.

**The parser's other refusals answer with its own status and message,**
not `Request body must be a JSON object`:
- a charset or content encoding it can't decode: 415 (`unsupported
  charset "LATIN1"`, `unsupported content encoding "zz"`);
- a body that ends early, or doesn't match its Content-Length: 400;
- **Planned:** a compressed body that won't decompress: 400, with the
  parser's message (`incorrect header check`).

### 2.2 A field of the wrong type

**A field sent as a JSON type other than its declared one is
refused,** with a message that names the field and the type it takes:
`name must be a string`, `isAttached must be a boolean`. Nothing is
converted. `7` is refused where a string belongs, `"7"` is a string and
stays one, and `"false"` is refused where a boolean belongs.

- **`null` is the right type only where a field accepts it,** such as a
  `description` it clears, a `parentId` it makes top-level, or a
  `workphaseId` it files in Unsorted
  ([`../row-references/`](../row-references/) §2). Everywhere else it's
  the wrong type, and it isn't read as "left out".
- **Planned:** **`null` means none wherever a field has a none, and is
  the wrong type where it doesn't.** Replaces the bullet above.
  - **A value a row stores** takes `null` where the row can hold none:
    `null` clears a `description`, makes a `parentId` top-level, and
    leaves an item with no workphase
    ([`../row-references/`](../row-references/) §2). That differs from
    leaving the field out, which keeps the value, or takes the default
    its feature's page gives it (§2.3a).
  - **A field a write reads but no row stores,** such as a move's anchor
    and side, or the template a workflow create copies, has a none
    wherever leaving it out is valid. `null` then means the same as
    leaving it out.
  - **A value that's never none,** such as an item's `status` or
    `isAttached`, or a project's `name`, refuses `null` as the wrong
    type, and doesn't read it as left out.
  - **Why:** `null` says "none". Where a field can be none, the caller
    means that, and where it can't, the caller is asking for something
    the field can't hold.
- **The type is checked, not the content.** Whether a string is blank,
  padded or on an allowed list is the field's own rule, and this one
  doesn't change it.
- **Only the fields a write reads are checked.** A field the write
  doesn't read is ignored, whatever it holds.
- **Why nothing is converted:** a converted value is stored as something
  the caller didn't send. `7` kept as `"7.0"`, or `"false"` read as
  true, succeeds, and nothing tells the caller it was misread. A 400
  costs one retry, for the same reason as
  [`../row-references/`](../row-references/) §1.

### 2.3 A field that's missing

**A field a write requires is refused when it's left out.** Whether a
field is required is its feature's page's.

### 2.3a A field that's left out, and fields that contradict

**A field a write doesn't require, when left out, takes the
default its feature's rules give it.** The feature's page says what the
default is. Example: an item create that names neither a status nor a
workphase makes a Backlog item
([`../item-status/`](../item-status/) §4.1).

**A request whose fields contradict each other is refused
with a 400, and nothing changes** (§2.5). Neither field is applied. The
message names the fields in conflict and says what to change. Example: an
item create that names a workphase and `status: backlog` is refused,
since a workphase applies only to an Active item.

**Why the two differ:** a default is a documented choice the caller can
read, and a contradiction has no documented answer. The server can't know
which field the caller meant, and picking one would give the caller
something they didn't ask for, with nothing to say so.

**A default is for a field left out, never for one that's wrong.** A
field of the wrong type, or one that names no row, is refused on its own
(§2.2, §2.4), and isn't replaced by a default.

### 2.4 A reference that names no row

**A reference in the body that names no row is a 400,** by
[`../row-references/`](../row-references/) §1: a body reference is data
the request carries, so the problem is the request's, not a row the
request's path named (§3).

**Every write applies this, whatever the resource.** That
includes a reference that names the owner of what's created, such as a
board's workflow, a column's board, or the label a label assignment
names, and the ids of a reorder.

Example: assigning a label is `POST /api/labels/item/{itemId}` with a
`labelId` in the body. An `itemId` no item has is a 404 (§3), and a
`labelId` no label has is a 400.

### 2.5 A value a rule refuses

**A request whose values break a business rule is a 400,** such as a
reparent that makes a cycle, one past the depth cap, or a move that
would strand a Free item in another workflow
([`../item-attachment/`](../item-attachment/) §7–§9,
[`../project-tree/`](../project-tree/) §3), or one whose fields
contradict each other (§2.3a). It's a 400 even when the
rule reads rows the request doesn't name, such as the subtree a move
carries: what the request asked for is what's refused.

## 3. 404: a row the path names doesn't exist

**An id in the request's path that names no row is a 404,** on every
method. The path's target is the row the operation acts on, and a
nested path's owner is the row it acts under, such as the item in
`/api/attachments/item/{itemId}`. A path id is never format-checked: it
always arrives as a string.

The rule holds for every operation, including:
- a create under an owner no row has, such as an attachment for an item
  no item has;
- a list under an owner no row has;
- a delete by an id no row has, such as an attachment's or a label's.

**A list under an owner that exists is a 200,** and is `[]` when the
owner has nothing under it. The 404 is for an owner no row has, never
for an empty result.

**A query filter isn't a target.** A list filtered by an id that names
no row is a 200 and `[]`, since the filter selects rows and names none
to act on.

**Removing a link that isn't there is a 204.** When the item and the
label the path names both exist and the label isn't on the item, the
request has done what it asked, and answers 204, as assigning a label
the item already has succeeds. An item or a label that
names no row is still a 404.

## 4. 409: a one-only or last-one rule blocks a valid request

**A 409 means the request is well-formed, every reference it names
exists, and the stored rows alone block it.** The rules that answer one
are a feature's: a project's one workflow of its own
([`../project-tree/`](../project-tree/) §10), and a workflow's last
board ([`../boards-columns-unsorted/`](../boards-columns-unsorted/) §1).

**A 409 reclassifies no other refusal.** Any other business rule's
refusal stays a 400, even where it reads rows the request doesn't name
(§2.5).

## 5. 500: a failure the caller didn't cause

**A 500 is the server's own fault,** such as the database failing or a
bug. It answers with an `error` message: either the generic `Internal
server error` or the cause's own message, decided route by route. Either
is acceptable. The cause is logged.

**Planned:** **no input may produce a 500.** A 500 that a request can
provoke is a missing 400 or 404 (§2, §3), such as a body the route can't
read, a field of a type it can't take, or a reference whose row the
database would refuse.

## 6. 204: success with nothing to report

**A write that worked, where a body would tell the caller nothing,
answers 204.** After a delete, the row is gone, and there's nothing to
return.

**A delete answers 200 with a body only when it has something to
report,** and answers 204 otherwise. Deleting a workphase answers 200
with the columns it shrank and deleted when it changed any, and 204 when
it changed none ([`../boards-columns-unsorted/`](../boards-columns-unsorted/)
§8).

**A create answers 201 with the row, and an edit answers 200.**

## 7. Which check runs first

**A request is checked in this order, and the first failure is its
answer:**

1. **The body as a whole** (§2.1). It's checked before
   anything else, whether or not the row the path names exists. An edit
   of a missing row with an array body is a 400, not a 404.
2. **The row the path names** (§3).
3. **Each body field.** A field is checked for being present, then for
   its type, then for its row
   ([`../row-references/`](../row-references/) §1). Every one of these
   failures is a 400.

**The order between different fields isn't ruled.** When a request has
several faulty fields, which one the answer names is the route's to
choose, and a caller can't rely on it. A route may check every field's
presence or type before it looks up any row, as a column create checks
all three references' types before it looks up its board. Either order
is correct, as long as each field's own order holds.

**Why this order:** a body that can't be read as an object leaves
nothing to check a field of, so it comes first. After that, a missing
target is reported before any field is read, so a caller that gets a 400
for a field knows its target exists.

Example: `PUT /api/items/{id}` for an `id` no item has, with a
`name` of `7`, is a 404: the path's row is checked before a body field.
The same request with an `id` that exists is a 400, `name must be a
string`.

## 8. What these rules don't cover

**The type of a path or a query value is not checked,** since each
always arrives as a string. A path id is looked up (§3), and a query
filter selects (§3).

**The routes the test helpers call, under `/api/test`,** aren't part of
the API a caller can rely on, and these rules don't govern them.

---

## Open questions

Not settled. Don't derive test cases from anything in this section. Everything outside it is settled.

None open.
