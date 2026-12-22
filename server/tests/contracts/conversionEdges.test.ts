// Probes native conversion boundaries and generated-type limits independently of HTTP
// behavior tests. A passing conversion is not proof that a business rule is correct.

import { describe, expect, it } from 'vitest';
import * as z from 'zod';
import { version as applicationCompilerVersion } from 'typescript';
import { Ajv2020, generateTypes, documentValidator } from '../../../tools/api-contracts/document.js';
import { basicConsumer, compileConsumer, consumerCompilerVersion } from '../../../tools/api-contracts/appCompiler.js';
import { contractOperations, contractSchemas, createContractDocument } from '../../src/schemas/openapi.js';

describe('native conversion boundaries', () => {
  it('distinguishes defaulted input from output', () => {
    const schema = z.object({ value: z.string().default('fallback') });
    expect(z.toJSONSchema(schema, { io: 'input' }).required).toBeUndefined();
    expect(z.toJSONSchema(schema, { io: 'output' }).required).toEqual(['value']);
  });

  it('coercion requires an explicit wire-representation check', () => {
    const schema = z.coerce.number();
    const ajv = new Ajv2020({ strict: false });
    expect(schema.safeParse('7').success).toBe(true);
    expect(z.toJSONSchema(schema, { io: 'input' }).type).toBe('number');
    expect(z.toJSONSchema(schema, { io: 'output' }).type).toBe('number');
    expect(ajv.compile(z.toJSONSchema(schema, { io: 'input' }))('7')).toBe(false);
  });

  it('unrepresentable transforms fail generation rather than silently widening output', () => {
    expect(() => z.toJSONSchema(z.string().transform(value => value.length))).toThrow();
  });

  it('custom refinements need independent representation checks', () => {
    const schema = z.string().refine(value => value.startsWith('allowed'));
    expect(schema.safeParse('wrong').success).toBe(false);
    expect(new Ajv2020({ strict: false }).compile(z.toJSONSchema(schema))('wrong')).toBe(true);
  });

  it('Ajv defaults and coercion are opt-in changes to input', () => {
    const schema = { type: 'object', properties: { value: { type: 'number', default: 7 } }, required: ['value'] };
    const missing: Record<string, unknown> = {};
    const stringValue = { value: '7' };
    const pure = new Ajv2020({ useDefaults: false, coerceTypes: false });
    expect(pure.compile(schema)(missing)).toBe(false);
    expect(pure.compile(schema)(stringValue)).toBe(false);
    expect(missing).toEqual({});
    expect(stringValue).toEqual({ value: '7' });
    const changing = new Ajv2020({ useDefaults: true, coerceTypes: true });
    expect(changing.compile(schema)(missing)).toBe(true);
    expect(changing.compile(schema)(stringValue)).toBe(true);
    expect(missing).toEqual({ value: 7 });
    expect(stringValue).toEqual({ value: 7 });
  });

  it('an unoptional z.unknown() key is required but accepts null, and the emitted schema says so', () => {
    const schema = z.looseObject({ field: z.unknown() });
    expect(schema.safeParse({}).success).toBe(false);
    expect(schema.safeParse({ field: null }).success).toBe(true);
    // In memory only: JSON can't carry an undefined value, so no request tells it from a missing key.
    expect(schema.safeParse({ field: undefined }).success).toBe(true);
    expect(z.toJSONSchema(schema, { io: 'input' }).required).toEqual(['field']);
    // The item move's intent branches rest on it: an empty body has no intent, a null value has.
    expect(contractSchemas.ItemMove.safeParse({}).success).toBe(false);
    expect(contractSchemas.ItemMove.safeParse({ workphaseId: null }).success).toBe(true);
  });

  // Roadmap D6: a shared component that needs one form as a request and another as a response is the
  // trigger for a comparable zod-openapi trial. None does today. A component whose input and output forms
  // differ must stay on one side; `Id`, `ItemStatus` and `TrackingMode`, the three used both ways, convert identically.
  it('no shared component needs different input and output forms', () => {
    const registry = z.registry<{ id: string }>();
    for (const [name, schema] of Object.entries(contractSchemas)) registry.add(schema, { id: name });
    const options = { uri: (id: string) => `#/components/schemas/${id}` };
    const forms = (io: 'input' | 'output') =>
      z.toJSONSchema(registry, { ...options, io }).schemas as Record<string, unknown>;
    const input = forms('input');
    const output = forms('output');
    // The components a set of roots reaches, read in the form those roots are used in.
    const closure = (roots: (string | undefined)[], form: Record<string, unknown>) => {
      const names = new Set<string>();
      const visit = (name: string) => {
        if (names.has(name)) return;
        if (!(name in form)) throw new Error(`Unregistered contract schema: ${name}`);
        names.add(name);
        for (const match of JSON.stringify(form[name]).matchAll(/#\/components\/schemas\/(\w+)/g)) visit(match[1]);
      };
      for (const root of roots) if (root) visit(root);
      return names;
    };
    const requests = closure(
      contractOperations.flatMap(op => [op.body, op.query, ...op.parameters.map(parameter => parameter.schema)]),
      input,
    );
    const responses = closure(
      contractOperations.flatMap(op => Object.values(op.responses).map(r => r.schema)),
      output,
    );
    const both = [...requests].filter(name => responses.has(name));
    expect(both).toEqual(['Id', 'ItemStatus', 'TrackingMode']);
    expect(both.filter(name => JSON.stringify(input[name]) !== JSON.stringify(output[name]))).toEqual([]);
    // The one component whose forms differ is a path-parameter object no operation names.
    const differing = Object.keys(contractSchemas).filter(
      name => JSON.stringify(input[name]) !== JSON.stringify(output[name]),
    );
    expect(differing).toEqual(['IdParams']);
    expect(requests.has('IdParams') || responses.has('IdParams')).toBe(false);
  });

  it('validation preserves unknown fields and input values', () => {
    const value = { workphaseId: null, scopeWorkphaseIds: 'ignored', surprise: { kept: true } };
    const before = structuredClone(value);
    expect(contractSchemas.ItemMove.safeParse(value).success).toBe(true);
    expect(value).toEqual(before);
    expect(contractSchemas.ItemMove.safeParse({ workphaseId: 7 }).success).toBe(false);
    expect(documentValidator(createContractDocument(), 'ItemMove')(value)).toBe(true);
    expect(value).toEqual(before);
  });

  it('generated declarations compile existing callers, and miss a forbidden position the schema refuses', async () => {
    expect(consumerCompilerVersion).toBe(applicationCompilerVersion);
    const document = createContractDocument();
    const generated = await generateTypes(document);
    expect(compileConsumer(generated, basicConsumer)).toEqual([]);
    // A move with no intent, and an anchor with no side, fail to compile; a `position` compiles.
    const payloads = [{}, { workphaseId: null, position: 7 }, { anchorId: 'neighbor' }];
    for (const [index, payload] of payloads.entries()) {
      const source = `import type { components } from './generated';
        export const body: components['schemas']['ItemMove'] = ${JSON.stringify(payload)};`;
      expect(compileConsumer(generated, source).length > 0).toBe(index !== 1);
      expect(contractSchemas.ItemMove.safeParse(payload).success).toBe(false);
      expect(documentValidator(document, 'ItemMove')(payload)).toBe(false);
    }
  });
});
