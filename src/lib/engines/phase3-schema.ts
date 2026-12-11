/* ---------------- JSON Schema Generator (Draft-07 / 2020-12) ---------------- */

export function generateJsonSchema(
  raw: string,
  options: { draft: '2020-12' | 'draft-07'; title: string; allRequired: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const schemaUri =
      options.draft === '2020-12'
        ? 'https://json-schema.org/draft/2020-12/schema'
        : 'http://json-schema.org/draft-07/schema#';
    const body = inferSchemaNode(parsed, options.allRequired);
    const schema = {
      $schema: schemaUri,
      ...(options.title.trim() ? { title: options.title.trim() } : {}),
      ...body,
    };
    return { output: JSON.stringify(schema, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function detectStringFormat(s: string): string | undefined {
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return 'email';
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(s)) return 'uuid';
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(s)) return 'date-time';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return 'date';
  if (/^https?:\/\/\S+$/i.test(s)) return 'uri';
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(s)) return 'ipv4';
  return undefined;
}

function inferSchemaNode(val: unknown, allRequired: boolean): Record<string, unknown> {
  if (val === null) return { type: 'null' };
  if (typeof val === 'boolean') return { type: 'boolean' };
  if (typeof val === 'number') return { type: Number.isInteger(val) ? 'integer' : 'number' };
  if (typeof val === 'string') {
    const fmt = detectStringFormat(val);
    return fmt ? { type: 'string', format: fmt } : { type: 'string' };
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return { type: 'array', items: {} };
    return { type: 'array', items: inferSchemaNode(val[0], allRequired) };
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    const properties: Record<string, unknown> = {};
    const required: string[] = [];
    for (const [k, v] of entries) {
      properties[k] = inferSchemaNode(v, allRequired);
      if (allRequired && v !== null) required.push(k);
    }
    return {
      type: 'object',
      properties,
      ...(required.length > 0 ? { required } : {}),
    };
  }
  return {};
}

/* ---------------- JSON Schema Validator ---------------- */

export interface SchemaViolation {
  path: string;
  message: string;
}

export function validateAgainstSchema(
  dataRaw: string,
  schemaRaw: string
): { valid: boolean; violations: SchemaViolation[]; parseError?: string } {
  let data: unknown;
  let schema: Record<string, unknown>;
  try {
    data = JSON.parse(dataRaw);
  } catch (err) {
    return { valid: false, violations: [], parseError: `JSON Data error: ${err instanceof Error ? err.message : 'Invalid JSON'}` };
  }
  try {
    schema = JSON.parse(schemaRaw);
  } catch (err) {
    return { valid: false, violations: [], parseError: `JSON Schema error: ${err instanceof Error ? err.message : 'Invalid JSON'}` };
  }

  const violations: SchemaViolation[] = [];
  checkSchemaNode(data, schema, '$', violations);
  return { valid: violations.length === 0, violations };
}

function checkSchemaNode(
  val: unknown,
  schema: Record<string, unknown>,
  path: string,
  out: SchemaViolation[]
) {
  if (!schema || typeof schema !== 'object') return;

  if (schema.type) {
    const expected = Array.isArray(schema.type) ? (schema.type as string[]) : [String(schema.type)];
    const actual = val === null ? 'null' : Array.isArray(val) ? 'array' : typeof val;
    const ok = expected.some((t) =>
      t === 'integer' ? typeof val === 'number' && Number.isInteger(val) : t === actual
    );
    if (!ok) {
      out.push({ path, message: `Expected type ${expected.join(' | ')}, got ${actual}` });
      return;
    }
  }

  if (Array.isArray(schema.enum) && !schema.enum.some((e) => Object.is(e, val))) {
    out.push({ path, message: `Value must be one of: ${schema.enum.map((e) => JSON.stringify(e)).join(', ')}` });
  }

  if (typeof val === 'string') {
    if (typeof schema.minLength === 'number' && val.length < schema.minLength) {
      out.push({ path, message: `String length ${val.length} is less than minLength ${schema.minLength}` });
    }
    if (typeof schema.maxLength === 'number' && val.length > schema.maxLength) {
      out.push({ path, message: `String length ${val.length} exceeds maxLength ${schema.maxLength}` });
    }
    if (typeof schema.pattern === 'string' && !new RegExp(schema.pattern).test(val)) {
      out.push({ path, message: `String does not match pattern /${schema.pattern}/` });
    }
    if (schema.format === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      out.push({ path, message: `Invalid email format` });
    }
    if (schema.format === 'uri' && !/^https?:\/\/\S+$/i.test(val)) {
      out.push({ path, message: `Invalid URI format` });
    }
  }

  if (typeof val === 'number') {
    if (typeof schema.minimum === 'number' && val < schema.minimum) {
      out.push({ path, message: `Value ${val} is below minimum ${schema.minimum}` });
    }
    if (typeof schema.maximum === 'number' && val > schema.maximum) {
      out.push({ path, message: `Value ${val} exceeds maximum ${schema.maximum}` });
    }
  }

  if (Array.isArray(val)) {
    if (typeof schema.minItems === 'number' && val.length < schema.minItems) {
      out.push({ path, message: `Array has ${val.length} items, minimum is ${schema.minItems}` });
    }
    if (schema.items && typeof schema.items === 'object') {
      val.forEach((item, i) => checkSchemaNode(item, schema.items as Record<string, unknown>, `${path}[${i}]`, out));
    }
  }

  if (val && typeof val === 'object' && !Array.isArray(val)) {
    const obj = val as Record<string, unknown>;
    if (Array.isArray(schema.required)) {
      for (const reqKey of schema.required as string[]) {
        if (!(reqKey in obj)) {
          out.push({ path: `${path}.${reqKey}`, message: `Missing required property "${reqKey}"` });
        }
      }
    }
    const props = (schema.properties ?? {}) as Record<string, Record<string, unknown>>;
    for (const [k, propSchema] of Object.entries(props)) {
      if (k in obj) {
        checkSchemaNode(obj[k], propSchema, `${path}.${k}`, out);
      }
    }
    if (schema.additionalProperties === false) {
      for (const k of Object.keys(obj)) {
        if (!(k in props)) {
          out.push({ path: `${path}.${k}`, message: `Additional property "${k}" is not allowed` });
        }
      }
    }
  }
}

/* ---------------- Client-Side Mock Data Generator ---------------- */

const FIRST_NAMES = ['Aarav', 'Elena', 'Marcus', 'Priya', 'Liam', 'Sofia', 'Kenji', 'Maya', 'Noah', 'Zara'];
const LAST_NAMES = ['Patel', 'Rostova', 'Vance', 'Sharma', 'Chen', 'Moreau', 'Sato', 'Lin', 'Brooks', 'Kovacs'];
const ROLES = ['admin', 'editor', 'viewer', 'developer', 'analyst'];
const COUNTRIES = ['US', 'IN', 'DE', 'UK', 'JP', 'CA', 'FR', 'AU'];

export function generateMockDataset(count: number, fields: { name: string; kind: string }[]): string {
  const safeCount = Math.min(Math.max(1, count), 500);
  const rows = Array.from({ length: safeCount }, (_, i) => {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[(i * 3 + 2) % LAST_NAMES.length];
    const row: Record<string, unknown> = {};
    for (const f of fields) {
      if (!f.name.trim()) continue;
      if (f.kind === 'id') row[f.name] = i + 1;
      else if (f.kind === 'uuid') row[f.name] = crypto.randomUUID ? crypto.randomUUID() : `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`;
      else if (f.kind === 'name') row[f.name] = `${first} ${last}`;
      else if (f.kind === 'email') row[f.name] = `${first.toLowerCase()}.${last.toLowerCase()}${i + 1}@example.com`;
      else if (f.kind === 'role') row[f.name] = ROLES[i % ROLES.length];
      else if (f.kind === 'country') row[f.name] = COUNTRIES[i % COUNTRIES.length];
      else if (f.kind === 'price') row[f.name] = Number((19 + ((i * 37) % 280) + 0.99).toFixed(2));
      else if (f.kind === 'boolean') row[f.name] = i % 3 !== 0;
      else if (f.kind === 'date') {
        const d = new Date(Date.now() - i * 86_400_000 * 3);
        row[f.name] = d.toISOString();
      }
    }
    return row;
  });
  return JSON.stringify(rows, null, 2);
}

/* ---------------- JWT Decoder ---------------- */

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  isExpired?: boolean;
  expiresAt?: string;
  issuedAt?: string;
}

export function decodeJwtToken(token: string): { result?: DecodedJwt; error?: string } {
  const cleaned = token.trim().replace(/^Bearer\s+/i, '');
  if (!cleaned) return {};
  const parts = cleaned.split('.');
  if (parts.length < 2) {
    return { error: 'JWT must have at least Header and Payload segments separated by dots (header.payload.signature).' };
  }
  try {
    const decodePart = (p: string) => {
      let b64 = p.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4 !== 0) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes)) as Record<string, unknown>;
    };
    const header = decodePart(parts[0]);
    const payload = decodePart(parts[1]);
    const exp = typeof payload.exp === 'number' ? payload.exp : undefined;
    const iat = typeof payload.iat === 'number' ? payload.iat : undefined;

    return {
      result: {
        header,
        payload,
        signature: parts[2] ?? '',
        isExpired: exp !== undefined ? Date.now() / 1000 > exp : undefined,
        expiresAt: exp !== undefined ? new Date(exp * 1000).toISOString() : undefined,
        issuedAt: iat !== undefined ? new Date(iat * 1000).toISOString() : undefined,
      },
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Failed to decode JWT segments' };
  }
}

/* ---------------- JSON-LD & Schema.org Tester ---------------- */

export function inspectJsonLd(raw: string): {
  validJson: boolean;
  hasContext: boolean;
  types: string[];
  warnings: string[];
  error?: string;
} {
  if (!raw.trim()) return { validJson: false, hasContext: false, types: [], warnings: [] };
  try {
    const parsed = JSON.parse(raw);
    const items = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.['@graph'])
        ? parsed['@graph']
        : [parsed];
    const hasContext = Boolean(parsed?.['@context']);
    const types: string[] = [];
    const warnings: string[] = [];

    if (!hasContext) warnings.push('Missing "@context" (usually "https://schema.org").');
    for (const item of items) {
      if (item && typeof item === 'object') {
        const t = (item as Record<string, unknown>)['@type'];
        if (typeof t === 'string') types.push(t);
        else if (Array.isArray(t)) types.push(...t.map(String));
      }
    }
    if (types.length === 0) warnings.push('No "@type" property found (e.g. Article, Product, FAQPage).');

    return { validJson: true, hasContext, types, warnings };
  } catch (err) {
    return {
      validJson: false,
      hasContext: false,
      types: [],
      warnings: [],
      error: err instanceof Error ? err.message : 'Invalid JSON-LD syntax',
    };
  }
}
