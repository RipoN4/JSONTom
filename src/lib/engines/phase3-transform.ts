import { jsonrepair } from 'jsonrepair';

/* ---------------- Stringify & Parse ---------------- */

export function stringifyText(raw: string): string {
  return JSON.stringify(raw);
}

export function parseStringified(raw: string): { output: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { output: '' };
  try {
    const parsed = JSON.parse(trimmed);
    return {
      output: typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2),
    };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON string' };
  }
}

/* ---------------- Key Sorter (with Priority Keys) ---------------- */

export function sortJsonKeysAdvanced(
  raw: string,
  options: { order: 'asc' | 'desc'; priorityKeys: string; recursive: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const priority = options.priorityKeys
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    const sortNode = (val: unknown, depth: number): unknown => {
      if (Array.isArray(val)) {
        return options.recursive ? val.map((v) => sortNode(v, depth + 1)) : val;
      }
      if (val !== null && typeof val === 'object') {
        const obj = val as Record<string, unknown>;
        const keys = Object.keys(obj).sort((a, b) => {
          const pa = priority.indexOf(a);
          const pb = priority.indexOf(b);
          if (pa !== -1 && pb !== -1) return pa - pb;
          if (pa !== -1) return -1;
          if (pb !== -1) return 1;
          return options.order === 'asc'
            ? a.localeCompare(b, undefined, { numeric: true })
            : b.localeCompare(a, undefined, { numeric: true });
        });
        const out: Record<string, unknown> = {};
        for (const k of keys) {
          out[k] = options.recursive ? sortNode(obj[k], depth + 1) : obj[k];
        }
        return out;
      }
      return val;
    };

    return { output: JSON.stringify(sortNode(parsed, 0), null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON' };
  }
}

/* ---------------- JSON5 / JSONC -> Strict JSON ---------------- */

export function json5ToStrictJson(
  raw: string,
  indent = 2
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const repaired = jsonrepair(raw);
    const parsed = JSON.parse(repaired);
    return { output: JSON.stringify(parsed, null, indent) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Could not parse JSON5/JSONC' };
  }
}

/* ---------------- Flatten & Unflatten ---------------- */

export function flattenJson(
  raw: string,
  delimiter = '.'
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const result: Record<string, unknown> = {};

    const walk = (val: unknown, prefix: string) => {
      if (val !== null && typeof val === 'object') {
        if (Array.isArray(val)) {
          if (val.length === 0) {
            result[prefix] = [];
            return;
          }
          val.forEach((item, idx) => {
            walk(item, prefix ? `${prefix}${delimiter}${idx}` : String(idx));
          });
        } else {
          const entries = Object.entries(val as Record<string, unknown>);
          if (entries.length === 0) {
            if (prefix) result[prefix] = {};
            return;
          }
          for (const [k, v] of entries) {
            walk(v, prefix ? `${prefix}${delimiter}${k}` : k);
          }
        }
      } else {
        result[prefix] = val;
      }
    };

    walk(parsed, '');
    return { output: JSON.stringify(result, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON' };
  }
}

export function unflattenJson(
  raw: string,
  delimiter = '.'
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { output: '', error: 'Input must be a flat JSON object.' };
    }
    const root: Record<string, unknown> = {};
    for (const [flatKey, val] of Object.entries(parsed as Record<string, unknown>)) {
      const parts = flatKey.split(delimiter);
      let curr: Record<string, unknown> | unknown[] = root;
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        const isLast = i === parts.length - 1;
        const nextIsIndex = !isLast && /^\d+$/.test(parts[i + 1]);
        if (isLast) {
          (curr as Record<string, unknown>)[part] = val;
        } else {
          const existing = (curr as Record<string, unknown>)[part];
          if (existing === undefined || existing === null || typeof existing !== 'object') {
            (curr as Record<string, unknown>)[part] = nextIsIndex ? [] : {};
          }
          curr = (curr as Record<string, unknown>)[part] as Record<string, unknown> | unknown[];
        }
      }
    }
    return { output: JSON.stringify(root, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON' };
  }
}

/* ---------------- Deep Merge ---------------- */

export function deepMergeJson(
  leftRaw: string,
  rightRaw: string,
  arrayStrategy: 'replace' | 'concat' | 'unique'
): { output: string; error?: string } {
  if (!leftRaw.trim() && !rightRaw.trim()) return { output: '' };
  try {
    const left = leftRaw.trim() ? JSON.parse(leftRaw) : {};
    const right = rightRaw.trim() ? JSON.parse(rightRaw) : {};

    const merge = (a: unknown, b: unknown): unknown => {
      if (Array.isArray(a) && Array.isArray(b)) {
        if (arrayStrategy === 'replace') return b;
        if (arrayStrategy === 'concat') return [...a, ...b];
        const seen = new Set(a.map((x) => JSON.stringify(x)));
        const out = [...a];
        for (const item of b) {
          const key = JSON.stringify(item);
          if (!seen.has(key)) {
            seen.add(key);
            out.push(item);
          }
        }
        return out;
      }
      if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
        const out: Record<string, unknown> = { ...(a as Record<string, unknown>) };
        for (const [k, v] of Object.entries(b as Record<string, unknown>)) {
          out[k] = k in out ? merge(out[k], v) : v;
        }
        return out;
      }
      return b;
    };

    return { output: JSON.stringify(merge(left, right), null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

/* ---------------- JSON Patch (RFC 6902) ---------------- */

export interface JsonPatchOp {
  op: 'add' | 'remove' | 'replace';
  path: string;
  value?: unknown;
}

function escapePointer(seg: string): string {
  return seg.replace(/~/g, '~0').replace(/\//g, '~1');
}

function unescapePointer(seg: string): string {
  return seg.replace(/~1/g, '/').replace(/~0/g, '~');
}

export function generateJsonPatch(
  leftRaw: string,
  rightRaw: string
): { output: string; opsCount: number; error?: string } {
  try {
    const left = JSON.parse(leftRaw);
    const right = JSON.parse(rightRaw);
    const ops: JsonPatchOp[] = [];

    const walk = (a: unknown, b: unknown, ptr: string) => {
      if (Object.is(a, b)) return;
      if (a === null || b === null || typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) {
        ops.push({ op: 'replace', path: ptr || '/', value: b });
        return;
      }
      if (Array.isArray(a) && Array.isArray(b)) {
        const max = Math.max(a.length, b.length);
        for (let i = 0; i < max; i++) {
          const child = `${ptr}/${i}`;
          if (i >= a.length) ops.push({ op: 'add', path: `${ptr}/-`, value: b[i] });
          else if (i >= b.length) ops.push({ op: 'remove', path: `${ptr}/${b.length}` });
          else walk(a[i], b[i], child);
        }
        return;
      }
      if (typeof a === 'object' && typeof b === 'object') {
        const ao = a as Record<string, unknown>;
        const bo = b as Record<string, unknown>;
        for (const k of Object.keys(ao)) {
          if (!(k in bo)) ops.push({ op: 'remove', path: `${ptr}/${escapePointer(k)}` });
        }
        for (const k of Object.keys(bo)) {
          const child = `${ptr}/${escapePointer(k)}`;
          if (!(k in ao)) ops.push({ op: 'add', path: child, value: bo[k] });
          else walk(ao[k], bo[k], child);
        }
        return;
      }
      ops.push({ op: 'replace', path: ptr || '/', value: b });
    };

    walk(left, right, '');
    return { output: JSON.stringify(ops, null, 2), opsCount: ops.length };
  } catch (err) {
    return { output: '', opsCount: 0, error: err instanceof Error ? err.message : 'Invalid JSON' };
  }
}

export function applyJsonPatch(
  docRaw: string,
  patchRaw: string
): { output: string; error?: string } {
  try {
    let doc = JSON.parse(docRaw);
    const ops = JSON.parse(patchRaw) as JsonPatchOp[];
    if (!Array.isArray(ops)) return { output: '', error: 'Patch must be a JSON array of RFC 6902 operations.' };

    for (const op of ops) {
      const parts = op.path.split('/').slice(1).map(unescapePointer);
      if (parts.length === 0) {
        if (op.op === 'replace' || op.op === 'add') doc = op.value;
        continue;
      }
      let curr: Record<string, unknown> | unknown[] = doc;
      for (let i = 0; i < parts.length - 1; i++) {
        curr = (curr as Record<string, unknown>)[parts[i]] as Record<string, unknown> | unknown[];
        if (!curr || typeof curr !== 'object') throw new Error(`Invalid path: ${op.path}`);
      }
      const last = parts[parts.length - 1];
      if (Array.isArray(curr)) {
        if (op.op === 'add') {
          if (last === '-') curr.push(op.value);
          else curr.splice(Number(last), 0, op.value);
        } else if (op.op === 'remove') {
          curr.splice(Number(last), 1);
        } else if (op.op === 'replace') {
          curr[Number(last)] = op.value;
        }
      } else {
        if (op.op === 'add' || op.op === 'replace') curr[last] = op.value;
        else if (op.op === 'remove') delete curr[last];
      }
    }
    return { output: JSON.stringify(doc, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Patch apply failed' };
  }
}

/* ---------------- PII Redactor & Filter ---------------- */

const DEFAULT_SENSITIVE = ['password', 'secret', 'token', 'apikey', 'api_key', 'authorization', 'ssn', 'creditcard', 'card_number', 'email', 'phone'];

export function redactAndFilterJson(
  raw: string,
  options: {
    stripNulls: boolean;
    stripEmptyStrings: boolean;
    redactSensitive: boolean;
    customKeys: string;
    maskText: string;
  }
): { output: string; redactedCount: number; error?: string } {
  if (!raw.trim()) return { output: '', redactedCount: 0 };
  try {
    const parsed = JSON.parse(raw);
    let redactedCount = 0;
    const customList = options.customKeys
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const sensitiveSet = new Set([...(options.redactSensitive ? DEFAULT_SENSITIVE : []), ...customList]);

    const walk = (val: unknown): unknown => {
      if (Array.isArray(val)) {
        return val
          .map(walk)
          .filter((item) => !(options.stripNulls && item === null));
      }
      if (val !== null && typeof val === 'object') {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          if (options.stripNulls && v === null) continue;
          if (options.stripEmptyStrings && v === '') continue;
          const lower = k.toLowerCase();
          const isSensitive =
            sensitiveSet.has(lower) ||
            Array.from(sensitiveSet).some((s) => s.length >= 4 && lower.includes(s));
          if (isSensitive && (typeof v === 'string' || typeof v === 'number')) {
            out[k] = options.maskText || '[REDACTED]';
            redactedCount++;
          } else {
            out[k] = walk(v);
          }
        }
        return out;
      }
      return val;
    };

    return { output: JSON.stringify(walk(parsed), null, 2), redactedCount };
  } catch (err) {
    return { output: '', redactedCount: 0, error: err instanceof Error ? err.message : 'Invalid JSON' };
  }
}

/* ---------------- Key Case Converter ---------------- */

export type KeyCaseMode = 'camel' | 'snake' | 'pascal' | 'kebab' | 'screaming';

function splitWords(key: string): string[] {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[_\-\s]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());
}

function convertKeyCase(key: string, mode: KeyCaseMode): string {
  const words = splitWords(key);
  if (words.length === 0) return key;
  if (mode === 'snake') return words.join('_');
  if (mode === 'kebab') return words.join('-');
  if (mode === 'screaming') return words.join('_').toUpperCase();
  if (mode === 'pascal') return words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  return words[0] + words.slice(1).map((w) => w[0].toUpperCase() + w.slice(1)).join('');
}

export function convertJsonKeyCase(
  raw: string,
  mode: KeyCaseMode
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const walk = (val: unknown): unknown => {
      if (Array.isArray(val)) return val.map(walk);
      if (val !== null && typeof val === 'object') {
        const out: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          out[convertKeyCase(k, mode)] = walk(v);
        }
        return out;
      }
      return val;
    };
    return { output: JSON.stringify(walk(parsed), null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON' };
  }
}

/* ---------------- RFC 8785 Canonical JSON (JCS) & Web Crypto Hash ---------------- */

export function canonicalizeJson(raw: string): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    return { output: serializeJcs(parsed) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON' };
  }
}

function serializeJcs(val: unknown): string {
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return `[${val.map(serializeJcs).join(',')}]`;
  const obj = val as Record<string, unknown>;
  const keys = Object.keys(obj).sort(); // UTF-16 code unit order per RFC 8785
  return `{${keys.map((k) => `${JSON.stringify(k)}:${serializeJcs(obj[k])}`).join(',')}}`;
}

export async function computeDigestHex(
  text: string,
  algo: 'SHA-256' | 'SHA-384' | 'SHA-512'
): Promise<string> {
  const data = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest(algo, data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/* ---------------- JSON to cURL / Fetch / Python ---------------- */

export function buildHttpSnippet(
  raw: string,
  options: {
    target: 'curl' | 'fetch' | 'python';
    url: string;
    method: 'POST' | 'PUT' | 'PATCH';
    bearerToken: string;
  }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const compact = JSON.stringify(JSON.parse(raw));
    const pretty = JSON.stringify(JSON.parse(raw), null, 2);
    const url = options.url.trim() || 'https://api.example.com/v1/resource';
    const token = options.bearerToken.trim();

    if (options.target === 'curl') {
      const auth = token ? ` \\\n  -H "Authorization: Bearer ${token}"` : '';
      const escaped = compact.replace(/'/g, `'\\''`);
      return {
        output: `curl -X ${options.method} "${url}" \\\n  -H "Content-Type: application/json"${auth} \\\n  -d '${escaped}'`,
      };
    }

    if (options.target === 'fetch') {
      const authLine = token ? `\n    "Authorization": "Bearer ${token}",` : '';
      return {
        output: `const response = await fetch("${url}", {\n  method: "${options.method}",\n  headers: {\n    "Content-Type": "application/json",${authLine}\n  },\n  body: JSON.stringify(${pretty}),\n});\n\nconst data = await response.json();\nconsole.log(data);`,
      };
    }

    const authPy = token ? `\n    "Authorization": "Bearer ${token}",` : '';
    const pyBody = pretty.replace(/\btrue\b/g, 'True').replace(/\bfalse\b/g, 'False').replace(/\bnull\b/g, 'None');
    return {
      output: `import requests\n\nurl = "${url}"\nheaders = {\n    "Content-Type": "application/json",${authPy}\n}\npayload = ${pyBody}\n\nres = requests.${options.method.toLowerCase()}(url, json=payload, headers=headers)\nprint(res.status_code, res.json())`,
    };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON payload' };
  }
}
