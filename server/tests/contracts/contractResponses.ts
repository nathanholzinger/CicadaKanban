// The contract document the integrated tests check against, and the one response assertion they
// share: the response is validated against the schema the document associates with its method, path
// and status, then against the Zod schema of the same name.

import { expect } from 'vitest';
import { contractSchemas, createContractDocument } from '../../src/schemas/openapi.js';
import { responseAssertion } from '../../../tools/api-contracts/responses.js';

export const document: ReturnType<typeof createContractDocument> = createContractDocument();
const assertDocumentResponse = responseAssertion(document);

export function assertResponse(method: string, path: string, status: number, body: unknown, text: string) {
  const name = assertDocumentResponse({ method, path, status, body, text });
  if (name) {
    const schema = contractSchemas[name as keyof typeof contractSchemas];
    const parsed = schema.safeParse(body);
    expect(parsed.error?.issues, `${method} ${path} ${status} ${name}`).toBeUndefined();
  }
}
