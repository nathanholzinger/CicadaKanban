# BCU-6 — API body references

**Next ID:** BCU-6.3

| ID | Case | Priority | Status |
|---|---|---|---|
| BCU-6.1 | A create's owner reference in the body naming no row answers 400 | P1 | Automated |
| BCU-6.2 | A reorder id naming no row refuses the entire write | P0 | Automated |

---

## BCU-6.1 — A create's owner reference in the body naming no row answers 400

**Priority:** P1 · **Status:** Automated · **Rule:** wiki api-standards §2.4, wiki api-standards §1, wiki row-references §1

*Given* an otherwise valid board create, *when* its `workflowId` names no workflow, *then* it answers 400 with a JSON `error` naming `workflowId`, and every stored row is unchanged: neither a board nor its columns is created. *And given* an otherwise valid column create with valid range-end references, *when* its `boardId` names no board, *then* it answers 400 with a JSON `error` naming `boardId`, and every stored row is unchanged. Neither missing body owner reference answers 404.

**Automation test:** `tests/api/apiRequestReferences.spec.ts`

## BCU-6.2 — A reorder id naming no row refuses the entire write

**Priority:** P0 · **Status:** Automated · **Rule:** wiki api-standards §2.4, wiki api-standards §1

*Given* existing workphases with known positions, *when* an otherwise valid workphase reorder includes both existing ids whose positions it would change and an id no workphase has, *then* it answers 400 with a JSON `error` identifying the body reference, and every stored row is unchanged, including the existing workphases' positions and every column. *And given* existing columns with known positions, *when* an otherwise valid column reorder includes both existing ids whose positions it would change and an id no column has, *then* it answers 400 the same way, and every stored row is unchanged. Neither reorder partially writes the existing ids or answers 404 for the missing body reference.

**Automation test:** `tests/api/apiRequestReferences.spec.ts`
