import { XMLParser, XMLBuilder } from 'fast-xml-parser';
import { parse as parseToml, stringify as stringifyToml } from 'smol-toml';

/* ---------------- JSON <-> XML ---------------- */

export function jsonToXml(
  raw: string,
  options: { rootName: string; attrPrefix: string; format: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const builder = new XMLBuilder({
      ignoreAttributes: false,
      attributeNamePrefix: options.attrPrefix,
      format: options.format,
      indentBy: '  ',
      suppressEmptyNode: false,
    });
    const wrapped =
      parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) && Object.keys(parsed).length === 1
        ? parsed
        : { [options.rootName || 'root']: parsed };
    return { output: `<?xml version="1.0" encoding="UTF-8"?>\n${builder.build(wrapped)}` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

export function xmlToJson(
  raw: string,
  options: { attrPrefix: string; ignoreAttributes: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parser = new XMLParser({
      ignoreAttributes: options.ignoreAttributes,
      attributeNamePrefix: options.attrPrefix,
      parseTagValue: true,
      parseAttributeValue: true,
      trimValues: true,
    });
    const parsed = parser.parse(raw);
    return { output: JSON.stringify(parsed, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid XML input' };
  }
}

/* ---------------- JSON <-> TOML ---------------- */

export function jsonToToml(raw: string): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { output: '', error: 'TOML root must be a JSON object (key-value table).' };
    }
    return { output: stringifyToml(stripNullsForToml(parsed) as Record<string, unknown>) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function stripNullsForToml(val: unknown): unknown {
  if (Array.isArray(val)) return val.filter((v) => v !== null).map(stripNullsForToml);
  if (val !== null && typeof val === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      if (v !== null && v !== undefined) out[k] = stripNullsForToml(v);
    }
    return out;
  }
  return val;
}

export function tomlToJson(raw: string): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = parseToml(raw);
    return { output: JSON.stringify(parsed, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid TOML input' };
  }
}

/* ---------------- JSON <-> Query String ---------------- */

export function jsonToQueryString(
  raw: string,
  options: { prefixQuestion: boolean; arrayFormat: 'repeat' | 'brackets' }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { output: '', error: 'Query string input must be a JSON object.' };
    }
    const params = new URLSearchParams();
    appendParams(params, parsed as Record<string, unknown>, '', options.arrayFormat);
    const qs = params.toString();
    return { output: qs ? (options.prefixQuestion ? `?${qs}` : qs) : '' };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function appendParams(
  params: URLSearchParams,
  obj: Record<string, unknown>,
  prefix: string,
  arrayFormat: 'repeat' | 'brackets'
) {
  for (const [key, val] of Object.entries(obj)) {
    if (val === undefined || val === null) continue;
    const fullKey = prefix ? `${prefix}[${key}]` : key;
    if (Array.isArray(val)) {
      for (const item of val) {
        params.append(arrayFormat === 'brackets' ? `${fullKey}[]` : fullKey, String(item));
      }
    } else if (typeof val === 'object') {
      appendParams(params, val as Record<string, unknown>, fullKey, arrayFormat);
    } else {
      params.append(fullKey, String(val));
    }
  }
}

export function queryStringToJson(
  raw: string,
  options: { autoType: boolean }
): { output: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { output: '' };
  try {
    let qs = trimmed;
    if (/^https?:\/\//i.test(trimmed)) {
      qs = new URL(trimmed).search;
    }
    qs = qs.replace(/^\?/, '');
    const params = new URLSearchParams(qs);
    const out: Record<string, unknown> = {};
    for (const [rawKey, rawVal] of params.entries()) {
      const key = rawKey.endsWith('[]') ? rawKey.slice(0, -2) : rawKey;
      const val = options.autoType ? parseScalar(rawVal) : rawVal;
      if (Object.prototype.hasOwnProperty.call(out, key)) {
        const existing = out[key];
        out[key] = Array.isArray(existing) ? [...existing, val] : [existing, val];
      } else if (rawKey.endsWith('[]')) {
        out[key] = [val];
      } else {
        out[key] = val;
      }
    }
    return { output: JSON.stringify(out, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid query string' };
  }
}

function parseScalar(v: string): unknown {
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v === 'null') return null;
  if (v !== '' && !Number.isNaN(Number(v)) && !/^0\d+/.test(v)) return Number(v);
  return v;
}

/* ---------------- JSON <-> .env ---------------- */

export function jsonToEnv(
  raw: string,
  options: { uppercaseKeys: boolean; quoteAll: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { output: '', error: '.env input must be a JSON object.' };
    }
    const flat: [string, string][] = [];
    flattenEnv(parsed as Record<string, unknown>, '', flat, options.uppercaseKeys);
    const lines = flat.map(([k, v]) => {
      const needsQuote = options.quoteAll || /[\s#="'\n]/.test(v) || v === '';
      const formatted = needsQuote ? JSON.stringify(v) : v;
      return `${k}=${formatted}`;
    });
    return { output: lines.join('\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function flattenEnv(
  obj: Record<string, unknown>,
  prefix: string,
  out: [string, string][],
  uppercase: boolean
) {
  for (const [k, v] of Object.entries(obj)) {
    const keyPart = k.replace(/[^a-zA-Z0-9_]+/g, '_');
    const rawKey = prefix ? `${prefix}_${keyPart}` : keyPart;
    const finalKey = uppercase ? rawKey.toUpperCase() : rawKey;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      flattenEnv(v as Record<string, unknown>, finalKey, out, uppercase);
    } else if (Array.isArray(v)) {
      out.push([finalKey, JSON.stringify(v)]);
    } else {
      out.push([finalKey, v === null || v === undefined ? '' : String(v)]);
    }
  }
}

export function envToJson(
  raw: string,
  options: { autoType: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  const out: Record<string, unknown> = {};
  const lines = raw.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim().replace(/^export\s+/, '');
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    out[key] = options.autoType ? parseScalar(val) : val;
  }
  return { output: JSON.stringify(out, null, 2) };
}

/* ---------------- JSON <-> NDJSON / JSONL ---------------- */

export function jsonToNdjson(raw: string): { output: string; count: number; error?: string } {
  if (!raw.trim()) return { output: '', count: 0 };
  try {
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const lines = arr.map((item) => JSON.stringify(item));
    return { output: lines.join('\n'), count: lines.length };
  } catch (err) {
    return { output: '', count: 0, error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

export function ndjsonToJson(raw: string): { output: string; count: number; error?: string } {
  if (!raw.trim()) return { output: '', count: 0 };
  try {
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const items = lines.map((line, i) => {
      try {
        return JSON.parse(line);
      } catch (e) {
        throw new Error(`Line ${i + 1}: ${e instanceof Error ? e.message : 'Invalid JSON'}`);
      }
    });
    return { output: JSON.stringify(items, null, 2), count: items.length };
  } catch (err) {
    return { output: '', count: 0, error: err instanceof Error ? err.message : 'Invalid NDJSON' };
  }
}

/* ---------------- JSON <-> Base64 ---------------- */

export function jsonToBase64(
  raw: string,
  options: { urlSafe: boolean; minifyFirst: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const content = options.minifyFirst ? JSON.stringify(JSON.parse(raw)) : raw;
    const bytes = new TextEncoder().encode(content);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    let b64 = btoa(binary);
    if (options.urlSafe) {
      b64 = b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    }
    return { output: b64 };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Encoding failed' };
  }
}

export function base64ToJson(raw: string): { output: string; error?: string } {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return { output: '' };
  try {
    let b64 = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) b64 += '=';
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const decoded = new TextDecoder().decode(bytes);
    try {
      return { output: JSON.stringify(JSON.parse(decoded), null, 2) };
    } catch {
      return { output: decoded };
    }
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid Base64 string' };
  }
}

/* ---------------- JSON <-> Markdown Table ---------------- */

export function jsonToMarkdownTable(
  raw: string,
  options: { align: 'left' | 'center' | 'right' }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const rows: Record<string, unknown>[] = (Array.isArray(parsed) ? parsed : [parsed]).map((r) =>
      r !== null && typeof r === 'object' && !Array.isArray(r) ? (r as Record<string, unknown>) : { value: r }
    );
    if (rows.length === 0) return { output: '' };
    const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
    const sep = options.align === 'center' ? ':---:' : options.align === 'right' ? '---:' : '---';
    const esc = (v: unknown) => {
      if (v === null || v === undefined) return '';
      const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
      return s.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
    };
    const headerRow = `| ${headers.map(esc).join(' | ')} |`;
    const sepRow = `| ${headers.map(() => sep).join(' | ')} |`;
    const bodyRows = rows.map((r) => `| ${headers.map((h) => esc(r[h])).join(' | ')} |`);
    return { output: [headerRow, sepRow, ...bodyRows].join('\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

export function markdownTableToJson(raw: string): { output: string; error?: string } {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.includes('|'));
  if (lines.length < 2) return { output: '', error: 'Paste a valid Markdown table with header and separator rows.' };

  const splitRow = (line: string) =>
    line
      .replace(/^\|/, '')
      .replace(/\|$/, '')
      .split('|')
      .map((c) => c.trim());

  const headers = splitRow(lines[0]);
  const dataLines = lines.slice(2);
  const rows = dataLines.map((line) => {
    const cells = splitRow(line);
    const obj: Record<string, unknown> = {};
    headers.forEach((h, i) => {
      obj[h] = parseScalar(cells[i] ?? '');
    });
    return obj;
  });
  return { output: JSON.stringify(rows, null, 2) };
}

/* ---------------- JSON <-> HTML Table ---------------- */

export function jsonToHtmlTable(
  raw: string,
  options: { className: string }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const rows: Record<string, unknown>[] = (Array.isArray(parsed) ? parsed : [parsed]).map((r) =>
      r !== null && typeof r === 'object' && !Array.isArray(r) ? (r as Record<string, unknown>) : { value: r }
    );
    if (rows.length === 0) return { output: '' };
    const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
    const escHtml = (v: unknown) => {
      const s = v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v);
      return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    };
    const cls = options.className.trim() ? ` class="${escHtml(options.className.trim())}"` : '';
    const thead = `  <thead>\n    <tr>\n${headers.map((h) => `      <th>${escHtml(h)}</th>`).join('\n')}\n    </tr>\n  </thead>`;
    const tbody = `  <tbody>\n${rows
      .map(
        (r) =>
          `    <tr>\n${headers.map((h) => `      <td>${escHtml(r[h])}</td>`).join('\n')}\n    </tr>`
      )
      .join('\n')}\n  </tbody>`;
    return { output: `<table${cls}>\n${thead}\n${tbody}\n</table>` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

/* ---------------- JSON -> SQL (DDL & INSERT) ---------------- */

export type SqlDialect = 'postgres' | 'mysql' | 'sqlite';

export function jsonToSql(
  raw: string,
  options: { tableName: string; dialect: SqlDialect; includeCreate: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const rows: Record<string, unknown>[] = (Array.isArray(parsed) ? parsed : [parsed]).map((r) =>
      r !== null && typeof r === 'object' && !Array.isArray(r) ? (r as Record<string, unknown>) : { value: r }
    );
    if (rows.length === 0) return { output: '' };

    const table = (options.tableName || 'records').replace(/[^a-zA-Z0-9_]/g, '_');
    const q = (id: string) => (options.dialect === 'mysql' ? `\`${id}\`` : `"${id}"`);
    const cols = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));

    const parts: string[] = [];

    if (options.includeCreate) {
      const colDefs = cols.map((col) => {
        const sqlType = inferSqlType(rows.map((r) => r[col]), options.dialect);
        return `  ${q(col)} ${sqlType}`;
      });
      parts.push(`CREATE TABLE ${q(table)} (\n${colDefs.join(',\n')}\n);`);
    }

    const colList = cols.map(q).join(', ');
    const valueRows = rows.map((row) => {
      const vals = cols.map((c) => formatSqlLiteral(row[c], options.dialect));
      return `  (${vals.join(', ')})`;
    });
    parts.push(`INSERT INTO ${q(table)} (${colList})\nVALUES\n${valueRows.join(',\n')};`);

    return { output: parts.join('\n\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function inferSqlType(values: unknown[], dialect: SqlDialect): string {
  const nonNull = values.filter((v) => v !== null && v !== undefined);
  if (nonNull.length === 0) return 'TEXT';
  if (nonNull.every((v) => typeof v === 'boolean')) {
    return dialect === 'sqlite' ? 'INTEGER' : 'BOOLEAN';
  }
  if (nonNull.every((v) => typeof v === 'number')) {
    const allInt = nonNull.every((v) => Number.isInteger(v));
    return allInt ? 'INTEGER' : dialect === 'postgres' ? 'DOUBLE PRECISION' : 'REAL';
  }
  if (nonNull.some((v) => typeof v === 'object')) {
    return dialect === 'postgres' ? 'JSONB' : dialect === 'mysql' ? 'JSON' : 'TEXT';
  }
  return dialect === 'mysql' ? 'VARCHAR(255)' : 'TEXT';
}

function formatSqlLiteral(val: unknown, dialect: SqlDialect): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'boolean') return dialect === 'sqlite' ? (val ? '1' : '0') : val ? 'TRUE' : 'FALSE';
  const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
  return `'${str.replace(/'/g, "''")}'`;
}
