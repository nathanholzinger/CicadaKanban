# ATT-12 — API requests and item-owned resources

**Next ID:** ATT-12.11

The body and field cases name writes across items, projects, workflows, workphases, boards, columns, agents, attachments, item types and labels, including moves, reorders, comments and label assignments. Each attempt starts with otherwise valid input and existing targets and references, unless the case says otherwise. The owner cases use an item's attachments and labels.

| ID | Case | Priority | Status |
|---|---|---|---|
| ATT-12.1 | A body-taking operation refuses a missing, unreadable or non-object body | P1 | Automated |
| ATT-12.2 | An oversize body answers the parser's 413 | P2 | Open |
| ATT-12.3 | A read field's JSON type is checked without conversion | P0 | Automated |
| ATT-12.4 | A field a write does not read is ignored regardless of its value | P1 | Automated |
| ATT-12.5 | A missing path target or owner answers 404 | P1 | Automated |
| ATT-12.6 | An existing owner with no attachments or labels has an empty list | P1 | Automated |
| ATT-12.7 | A label reference in the body naming no row answers 400 | P1 | Automated |
| ATT-12.8 | Removing an absent label link succeeds when both rows exist | P2 | Automated |
| ATT-12.9 | Body validity precedes the path lookup, which precedes field checks | P1 | Automated |
| ATT-12.10 | A read field's JSON type is checked without conversion | P0 | Planned, replaces ATT-12.3 |

---

## ATT-12.1 — A body-taking operation refuses a missing, unreadable or non-object body

**Priority:** P1 · **Status:** Automated · **Rule:** wiki api-standards §2.1, wiki api-standards §1

*Given* an operation that takes a JSON object body, *when* it receives malformed JSON, JSON `null`, no body, a non-JSON Content-Type that leaves no body, or a JSON array, string, number or boolean instead of an object, *then* each answers 400 with JSON `{error: "Request body must be a JSON object"}`, and every stored row is unchanged. This holds for each body-taking operation in the setup, including every edit and both moves; an array never becomes an empty edit or a project append.

**Automation test:** `tests/api/apiRequestValidation.spec.ts`

## ATT-12.2 — An oversize body answers the parser's 413

**Priority:** P2 · **Status:** Open · **Rule:** wiki api-standards §2.1, wiki api-standards §1

*Given* a body-taking operation and an otherwise valid JSON object larger than the server's body-size limit, *when* the request is sent, *then* the response status is 413, its JSON body contains an `error` message, and every stored row is unchanged. The response retains the parser's size refusal rather than answering 400 or 500.

**Automation test:** —

## ATT-12.3 — A read field's JSON type is checked without conversion

**Priority:** P0 · **Status:** Automated · **Rule:** wiki api-standards §2.2, wiki api-standards §1

*Given* each write in the setup and each declared field it reads, *when* `7` is sent for a field that does not accept a number, or `null` for a field that does not accept null, *then* each answers 400 with a JSON `error` naming that field and its accepted type, and every stored row is unchanged. In particular:

- a string field also refuses an object and a one-element array containing an otherwise valid string; neither is bound or flattened into a stored string;
- `isAttached`, `triggersNotification`, `isTerminal` and `showAttachedChildren`, wherever a create, edit or move reads them, refuse `"false"`, `"true"`, `0`, `1` and `null`, with `<field> must be a boolean`;
- a reference field refuses an object and a one-element array holding an existing row's id, with a message naming the field and the string type it accepts; this includes a label assignment's `labelId` and a column edit's two range ends.

*And given* a valid item create or edit, *when* its `title` is the string `"7"`, *then* the write succeeds, answering 201 on create or 200 on edit, and the returned and stored title is exactly `"7"`. A field that accepts null retains its field-specific clearing behavior.

**Automation test:** `tests/api/apiRequestValidation.spec.ts`

## ATT-12.4 — A field a write does not read is ignored regardless of its value

**Priority:** P1 · **Status:** Automated · **Rule:** wiki api-standards §2.2

*Given* an otherwise valid item create, edit or move, and a field that operation does not read, *when* the same write is made with that field holding `7`, `null`, an object or an array, *then* each succeeds with the same status and the same stored values for the item's declared fields as the write with the unread field omitted. The field supplies no parent, attachment, workphase or placement instruction.

**Automation test:** `tests/api/itemUnreadFields.spec.ts`

## ATT-12.5 — A missing path target or owner answers 404

**Priority:** P1 · **Status:** Automated · **Rule:** wiki api-standards §3, wiki api-standards §1

*Given* ids that name no item, attachment or label, *when* each of these requests is made with an otherwise valid body wherever one is required:

- create an attachment under the missing item;
- list attachments or labels under the missing item;
- delete the missing attachment or the missing label;
- remove a label link with a missing item and an existing label, or an existing item and a missing label;

*then* each answers 404 with a JSON `error` identifying the missing resource, and every stored row is unchanged. A list does not answer `[]`, and a delete does not answer 204, for a path row that does not exist.

**Automation test:** `tests/api/apiRequestReferences.spec.ts`

## ATT-12.6 — An existing owner with no attachments or labels has an empty list

**Priority:** P1 · **Status:** Automated · **Rule:** wiki api-standards §3

*Given* item `X` exists and has no attachments and no assigned labels, *when* its attachments and its labels are listed, *then* each answers 200 with `[]`. No owner lookup mistakes the empty result for a missing item.

**Automation test:** `tests/api/apiRequestReferences.spec.ts`

## ATT-12.7 — A label reference in the body naming no row answers 400

**Priority:** P1 · **Status:** Automated · **Rule:** wiki api-standards §2.4, wiki api-standards §1, wiki row-references §1

*Given* item `X` exists, *when* a label assignment under `X` names a `labelId` no label has, or `labelId: ""`, *then* each answers 400 with a JSON `error` naming `labelId`, and every stored row is unchanged: no label is assigned. The missing body reference does not answer 404.

**Automation test:** `tests/api/apiRequestReferences.spec.ts`

## ATT-12.8 — Removing an absent label link succeeds when both rows exist

**Priority:** P2 · **Status:** Automated · **Rule:** wiki api-standards §3, wiki api-standards §6

*Given* item `X` and label `L` both exist, but `L` is not assigned to `X`, *when* the link between them is removed, *then* the response is 204 with no body. `X` and `L` still exist, the link is still absent, and all other rows are unchanged.

**Automation test:** `tests/api/apiRequestReferences.spec.ts`

## ATT-12.9 — Body validity precedes the path lookup, which precedes field checks

**Priority:** P1 · **Status:** Automated · **Rule:** wiki api-standards §7, wiki api-standards §2.1, wiki api-standards §2.2, wiki api-standards §3, wiki api-standards §1

*Given* an item id no item has, *when* an edit of it carries an array body, *then* it answers 400 with JSON `{error: "Request body must be a JSON object"}`. *When* the same missing target instead receives an object with `title: 7`, *then* it answers 404 with a JSON `error` identifying the missing item. *And given* item `X` exists, *when* the same object is sent to edit `X`, *then* it answers 400 with JSON `{error: "title must be a string"}`. Every attempt leaves every stored row unchanged. This body-before-target-before-fields order also holds for the other body-taking operations in the setup that name a path target or owner.

*And given* an operation in the setup reads body reference `F` before field `G`, with a valid object body and an existing path target wherever one is required, *when* `F` names no row and `G` has the wrong JSON type, *then* the answer is 400 with a JSON `error` naming `F` and its missing row, rather than `G` and its type. The later field's type check does not overtake the earlier field's row check, and every stored row is unchanged.

**Automation test:** `tests/api/apiRequestValidation.spec.ts`

## ATT-12.10 — A read field's JSON type is checked without conversion

**Priority:** P0 · **Status:** Planned, replaces ATT-12.3 · **Rule:** wiki api-standards §2.2, wiki api-standards §1, wiki item-status §2.1

*Given* each write in the setup and each declared field it reads, *when* `7` is sent for a field that does not accept a number, or `null` for a field that does not accept null, *then* each answers 400 with a JSON `error` naming that field and its accepted type, and every stored row is unchanged. In particular:

- a string field also refuses an object and a one-element array containing an otherwise valid string; neither is bound or flattened into a stored string;
- `isAttached`, `triggersNotification` and `showAttachedChildren`, wherever a create, edit or move reads them, refuse `"false"`, `"true"`, `0`, `1` and `null`, with `<field> must be a boolean`. A workphase write doesn't read `isTerminal`, so it ignores it ([STAT-1.4](../item-status/stat-1-status-and-workphase.md));
- a reference field refuses an object and a one-element array holding an existing row's id, with a message naming the field and the string type it accepts; this includes a label assignment's `labelId` and a column edit's two range ends.

*And given* a valid item create or edit, *when* its `title` is the string `"7"`, *then* the write succeeds, answering 201 on create or 200 on edit, and the returned and stored title is exactly `"7"`. A field that accepts null retains its field-specific clearing behavior. The values `status` takes are [STAT-3.2](../item-status/stat-3-status-field-and-writes.md)'s and [STAT-3.3](../item-status/stat-3-status-field-and-writes.md)'s.

**Automation test:** —
