/* =========================================================================
 * Expansion Phase B Engines:
 * 1. JSON Array Deduplicator
 * 2. JSON Group By & Aggregator
 * 3. JSON Array Splitter / Chunker
 * 4. JSON Random Sampler
 * 5. MongoDB Extended JSON (EJSON) Cleaner & Converter
 * 6. JSON <-> Java .properties
 * 7. JSON <-> INI Config
 * 8. JSON <-> MessagePack (Pure RFC / Spec Binary Codec)
 * 9. JSON <-> CBOR (Pure RFC 8949 Binary Codec)
 * ========================================================================= */

/* ---------------- 1. Array Deduplicator ---------------- */

export function deduplicateJsonArray(
  raw: string,
  options: { keyField: string; keep: 'first' | 'last'; caseInsensitive: boolean }
): { output: string; originalCount: number; uniqueCount: number; removedCount: number; error?: string } {
  if (!raw.trim()) return { output: '', originalCount: 0, uniqueCount: 0, removedCount: 0 };
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { output: '', originalCount: 0, uniqueCount: 0, removedCount: 0, error: 'Input must be a JSON array.' };
    }
    const field = options.keyField.trim();
    const list = options.keep === 'last' ? [...parsed].reverse() : parsed;
    const seen = new Set<string>();
    const kept: unknown[] = [];

    for (const item of list) {
      let sig: string;
      if (field && item && typeof item === 'object' && !Array.isArray(item)) {
        const val = getNested(item as Record<string, unknown>, field);
        sig = val === undefined ? `__missing__:${JSON.stringify(item)}` : JSON.stringify(val);
      } else {
        sig = canonicalSig(item);
      }
      if (options.caseInsensitive) sig = sig.toLowerCase();
      if (!seen.has(sig)) {
        seen.add(sig);
        kept.push(item);
      }
    }

    const finalArr = options.keep === 'last' ? kept.reverse() : kept;
    return {
      output: JSON.stringify(finalArr, null, 2),
      originalCount: parsed.length,
      uniqueCount: finalArr.length,
      removedCount: parsed.length - finalArr.length,
    };
  } catch (err) {
    return {
      output: '',
      originalCount: 0,
      uniqueCount: 0,
      removedCount: 0,
      error: err instanceof Error ? err.message : 'Invalid JSON input',
    };
  }
}

function getNested(obj: Record<string, unknown>, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, part) => {
    if (acc && typeof acc === 'object' && !Array.isArray(acc)) {
      return (acc as Record<string, unknown>)[part];
    }
    return undefined;
  }, obj);
}

function canonicalSig(val: unknown): string {
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return `[${val.map(canonicalSig).join(',')}]`;
  const obj = val as Record<string, unknown>;
  return `{${Object.keys(obj)
    .sort()
    .map((k) => `${JSON.stringify(k)}:${canonicalSig(obj[k])}`)
    .join(',')}}`;
}

/* ---------------- 2. Group By & Aggregator ---------------- */

export function groupByJsonArray(
  raw: string,
  options: { groupKey: string; aggKey: string; summaryOnly: boolean }
): { output: string; groupCount: number; error?: string } {
  if (!raw.trim()) return { output: '', groupCount: 0 };
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { output: '', groupCount: 0, error: 'Input must be a JSON array of objects.' };
    const key = options.groupKey.trim();
    if (!key) return { output: '', groupCount: 0, error: 'Enter a key name to group by.' };

    const groups = new Map<string, Record<string, unknown>[]>();
    for (const item of parsed) {
      const rec = item && typeof item === 'object' && !Array.isArray(item) ? (item as Record<string, unknown>) : { value: item };
      const gVal = getNested(rec, key);
      const label = gVal === undefined || gVal === null ? '(null)' : String(gVal);
      const arr = groups.get(label) ?? [];
      arr.push(rec);
      groups.set(label, arr);
    }

    const aggField = options.aggKey.trim();
    const out: Record<string, unknown> = {};

    for (const [label, rows] of groups.entries()) {
      if (!options.summaryOnly && !aggField) {
        out[label] = rows;
        continue;
      }
      const nums = aggField
        ? rows.map((r) => Number(getNested(r, aggField))).filter((n) => !Number.isNaN(n))
        : [];
      const sum = nums.reduce((a, b) => a + b, 0);
      const metrics: Record<string, unknown> = {
        count: rows.length,
        ...(nums.length > 0
          ? {
              sum: Number(sum.toFixed(4)),
              avg: Number((sum / nums.length).toFixed(4)),
              min: Math.min(...nums),
              max: Math.max(...nums),
            }
          : {}),
      };
      out[label] = options.summaryOnly ? metrics : { ...metrics, items: rows };
    }

    return { output: JSON.stringify(out, null, 2), groupCount: groups.size };
  } catch (err) {
    return { output: '', groupCount: 0, error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

/* ---------------- 3. Array Splitter / Chunker ---------------- */

export function splitJsonArray(
  raw: string,
  options: { mode: 'bySize' | 'byCount'; value: number }
): { chunks: string[]; totalItems: number; error?: string } {
  if (!raw.trim()) return { chunks: [], totalItems: 0 };
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { chunks: [], totalItems: 0, error: 'Input must be a JSON array.' };
    if (parsed.length === 0) return { chunks: [], totalItems: 0 };

    const safeVal = Math.max(1, Math.floor(options.value || 1));
    const size = options.mode === 'bySize' ? safeVal : Math.max(1, Math.ceil(parsed.length / safeVal));
    const chunks: string[] = [];
    for (let i = 0; i < parsed.length; i += size) {
      chunks.push(JSON.stringify(parsed.slice(i, i + size), null, 2));
    }
    return { chunks, totalItems: parsed.length };
  } catch (err) {
    return { chunks: [], totalItems: 0, error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

/* ---------------- 4. Random Sampler ---------------- */

export function sampleJsonArray(
  raw: string,
  options: { mode: 'count' | 'percent'; value: number; preserveOrder: boolean }
): { output: string; totalCount: number; sampledCount: number; error?: string } {
  if (!raw.trim()) return { output: '', totalCount: 0, sampledCount: 0 };
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { output: '', totalCount: 0, sampledCount: 0, error: 'Input must be a JSON array.' };
    const total = parsed.length;
    if (total === 0) return { output: '[]', totalCount: 0, sampledCount: 0 };

    const target =
      options.mode === 'count'
        ? Math.min(total, Math.max(1, Math.floor(options.value || 1)))
        : Math.min(total, Math.max(1, Math.round((total * Math.min(100, Math.max(1, options.value || 10))) / 100)));

    const indices = Array.from({ length: total }, (_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const picked = indices.slice(0, target);
    if (options.preserveOrder) picked.sort((a, b) => a - b);

    const sampled = picked.map((i) => parsed[i]);
    return {
      output: JSON.stringify(sampled, null, 2),
      totalCount: total,
      sampledCount: sampled.length,
    };
  } catch (err) {
    return { output: '', totalCount: 0, sampledCount: 0, error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

/* ---------------- 5. MongoDB Extended JSON (EJSON) ---------------- */

export function cleanMongoEjson(raw: string): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const walk = (v: unknown): unknown => {
      if (Array.isArray(v)) return v.map(walk);
      if (v && typeof v === 'object') {
        const o = v as Record<string, unknown>;
        const keys = Object.keys(o);
        if (keys.length === 1) {
          if (typeof o.$oid === 'string') return o.$oid;
          if (o.$date !== undefined) {
            if (typeof o.$date === 'string') return o.$date;
            if (typeof o.$date === 'number') return new Date(o.$date).toISOString();
            if (o.$date && typeof o.$date === 'object' && '$numberLong' in (o.$date as object)) {
              return new Date(Number((o.$date as Record<string, string>).$numberLong)).toISOString();
            }
          }
          if (typeof o.$numberLong === 'string') return Number(o.$numberLong);
          if (typeof o.$numberInt === 'string') return Number(o.$numberInt);
          if (typeof o.$numberDouble === 'string') return Number(o.$numberDouble);
          if (typeof o.$numberDecimal === 'string') return Number(o.$numberDecimal);
          if (typeof o.$uuid === 'string') return o.$uuid;
        }
        const out: Record<string, unknown> = {};
        for (const [k, child] of Object.entries(o)) out[k] = walk(child);
        return out;
      }
      return v;
    };
    return { output: JSON.stringify(walk(parsed), null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid MongoDB JSON' };
  }
}

export function jsonToMongoEjson(raw: string): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const walk = (v: unknown, key?: string): unknown => {
      if (Array.isArray(v)) return v.map((item) => walk(item));
      if (v && typeof v === 'object') {
        const out: Record<string, unknown> = {};
        for (const [k, child] of Object.entries(v as Record<string, unknown>)) {
          out[k] = walk(child, k);
        }
        return out;
      }
      if (typeof v === 'string') {
        if ((key === '_id' || key?.endsWith('Id')) && /^[0-9a-fA-F]{24}$/.test(v)) {
          return { $oid: v };
        }
        if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(v)) {
          return { $date: v };
        }
      }
      return v;
    };
    return { output: JSON.stringify(walk(parsed), null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

/* ---------------- 6. JSON <-> Java .properties ---------------- */

export function jsonToProperties(raw: string): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const lines: string[] = [];
    const walk = (v: unknown, prefix: string) => {
      if (Array.isArray(v)) {
        v.forEach((item, i) => walk(item, `${prefix}[${i}]`));
      } else if (v && typeof v === 'object') {
        for (const [k, child] of Object.entries(v as Record<string, unknown>)) {
          walk(child, prefix ? `${prefix}.${k}` : k);
        }
      } else {
        const str = v === null || v === undefined ? '' : String(v);
        const escaped = str.replace(/\\/g, '\\\\').replace(/\n/g, '\\n');
        lines.push(`${prefix}=${escaped}`);
      }
    };
    walk(parsed, '');
    return { output: lines.join('\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

export function propertiesToJson(
  raw: string,
  nestDots = true
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  const root: Record<string, unknown> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('!')) continue;
    const sep = trimmed.search(/[=:]/);
    if (sep === -1) continue;
    const key = trimmed.slice(0, sep).trim();
    const rawVal = trimmed.slice(sep + 1).trim().replace(/\\n/g, '\n');
    const val = parseScalar(rawVal);

    if (!nestDots) {
      root[key] = val;
    } else {
      const parts = key.split('.');
      let curr: Record<string, unknown> = root;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!curr[parts[i]] || typeof curr[parts[i]] !== 'object') curr[parts[i]] = {};
        curr = curr[parts[i]] as Record<string, unknown>;
      }
      curr[parts[parts.length - 1]] = val;
    }
  }
  return { output: JSON.stringify(root, null, 2) };
}

/* ---------------- 7. JSON <-> INI Config ---------------- */

export function jsonToIni(raw: string): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { output: '', error: 'INI root must be a JSON object.' };
    }
    const rootLines: string[] = [];
    const sections: string[] = [];

    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        const secLines = [`[${k}]`];
        for (const [sk, sv] of Object.entries(v as Record<string, unknown>)) {
          secLines.push(`${sk} = ${formatIniVal(sv)}`);
        }
        sections.push(secLines.join('\n'));
      } else {
        rootLines.push(`${k} = ${formatIniVal(v)}`);
      }
    }
    return { output: [...(rootLines.length ? [rootLines.join('\n')] : []), ...sections].join('\n\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function formatIniVal(v: unknown): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'object') return JSON.stringify(v);
  const s = String(v);
  return /[#;=\n]/.test(s) ? JSON.stringify(s) : s;
}

export function iniToJson(raw: string): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  const root: Record<string, unknown> = {};
  let current: Record<string, unknown> = root;

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith(';') || trimmed.startsWith('#')) continue;
    const secMatch = trimmed.match(/^\[([^\]]+)\]$/);
    if (secMatch) {
      const secName = secMatch[1].trim();
      if (!root[secName] || typeof root[secName] !== 'object') root[secName] = {};
      current = root[secName] as Record<string, unknown>;
      continue;
    }
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const k = trimmed.slice(0, eq).trim();
    let v = trimmed.slice(eq + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
      v = v.slice(1, -1);
    }
    current[k] = parseScalar(v);
  }
  return { output: JSON.stringify(root, null, 2) };
}

function parseScalar(v: string): unknown {
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v === 'null') return null;
  if (v !== '' && !Number.isNaN(Number(v)) && !/^0\d+/.test(v)) return Number(v);
  return v;
}

/* ---------------- Binary Hex/Base64 Helpers ---------------- */

function bytesToOutput(bytes: Uint8Array, encoding: 'hex' | 'base64'): string {
  if (encoding === 'hex') {
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ');
  }
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

function inputToBytes(raw: string, encoding: 'hex' | 'base64'): Uint8Array {
  const cleaned = raw.trim();
  if (encoding === 'hex') {
    const hex = cleaned.replace(/0x/gi, '').replace(/[^0-9a-fA-F]/g, '');
    if (hex.length % 2 !== 0) throw new Error('Hex string must have an even number of hex digits.');
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    return out;
  }
  let b64 = cleaned.replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  while (b64.length % 4 !== 0) b64 += '=';
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/* ---------------- 8. JSON <-> MessagePack (Pure Spec Codec) ---------------- */

export function jsonToMsgPack(
  raw: string,
  encoding: 'hex' | 'base64'
): { output: string; byteSize: number; error?: string } {
  if (!raw.trim()) return { output: '', byteSize: 0 };
  try {
    const parsed = JSON.parse(raw);
    const out: number[] = [];
    encodeMsgPack(parsed, out);
    const bytes = new Uint8Array(out);
    return { output: bytesToOutput(bytes, encoding), byteSize: bytes.length };
  } catch (err) {
    return { output: '', byteSize: 0, error: err instanceof Error ? err.message : 'MessagePack encode error' };
  }
}

export function msgPackToJson(
  raw: string,
  encoding: 'hex' | 'base64'
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const bytes = inputToBytes(raw, encoding);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const state = { offset: 0 };
    const decoded = decodeMsgPack(bytes, view, state);
    return { output: JSON.stringify(decoded, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid MessagePack input' };
  }
}

function encodeMsgPack(val: unknown, out: number[]) {
  if (val === null || val === undefined) {
    out.push(0xc0);
  } else if (typeof val === 'boolean') {
    out.push(val ? 0xc3 : 0xc2);
  } else if (typeof val === 'number') {
    if (Number.isInteger(val) && val >= -2147483648 && val <= 4294967295) {
      if (val >= 0 && val <= 127) out.push(val);
      else if (val >= -32 && val < 0) out.push(val & 0xff);
      else if (val >= 0 && val <= 0xff) out.push(0xcc, val);
      else if (val >= 0 && val <= 0xffff) out.push(0xcd, val >> 8, val & 0xff);
      else if (val >= 0) out.push(0xce, (val >>> 24) & 0xff, (val >>> 16) & 0xff, (val >>> 8) & 0xff, val & 0xff);
      else if (val >= -128) out.push(0xd0, val & 0xff);
      else if (val >= -32768) out.push(0xd1, (val >> 8) & 0xff, val & 0xff);
      else out.push(0xd2, (val >> 24) & 0xff, (val >> 16) & 0xff, (val >> 8) & 0xff, val & 0xff);
    } else {
      const buf = new ArrayBuffer(8);
      new DataView(buf).setFloat64(0, val, false);
      out.push(0xcb, ...new Uint8Array(buf));
    }
  } else if (typeof val === 'string') {
    const bytes = new TextEncoder().encode(val);
    const len = bytes.length;
    if (len <= 31) out.push(0xa0 | len);
    else if (len <= 0xff) out.push(0xd9, len);
    else if (len <= 0xffff) out.push(0xda, len >> 8, len & 0xff);
    else out.push(0xdb, (len >>> 24) & 0xff, (len >>> 16) & 0xff, (len >>> 8) & 0xff, len & 0xff);
    for (const b of bytes) out.push(b);
  } else if (Array.isArray(val)) {
    const len = val.length;
    if (len <= 15) out.push(0x90 | len);
    else if (len <= 0xffff) out.push(0xdc, len >> 8, len & 0xff);
    else out.push(0xdd, (len >>> 24) & 0xff, (len >>> 16) & 0xff, (len >>> 8) & 0xff, len & 0xff);
    for (const item of val) encodeMsgPack(item, out);
  } else if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    const len = entries.length;
    if (len <= 15) out.push(0x80 | len);
    else if (len <= 0xffff) out.push(0xde, len >> 8, len & 0xff);
    else out.push(0xdf, (len >>> 24) & 0xff, (len >>> 16) & 0xff, (len >>> 8) & 0xff, len & 0xff);
    for (const [k, v] of entries) {
      encodeMsgPack(k, out);
      encodeMsgPack(v, out);
    }
  }
}

function decodeMsgPack(bytes: Uint8Array, view: DataView, s: { offset: number }): unknown {
  if (s.offset >= bytes.length) throw new Error('Unexpected end of MessagePack stream');
  const b = bytes[s.offset++];
  if (b <= 0x7f) return b;
  if (b >= 0xe0) return b - 256;
  if ((b & 0xf0) === 0x80) return readMap(bytes, view, s, b & 0x0f);
  if ((b & 0xf0) === 0x90) return readArr(bytes, view, s, b & 0x0f);
  if ((b & 0xe0) === 0xa0) return readStr(bytes, s, b & 0x1f);
  if (b === 0xc0) return null;
  if (b === 0xc2) return false;
  if (b === 0xc3) return true;
  if (b === 0xca) { const v = view.getFloat32(s.offset, false); s.offset += 4; return v; }
  if (b === 0xcb) { const v = view.getFloat64(s.offset, false); s.offset += 8; return v; }
  if (b === 0xcc) return bytes[s.offset++];
  if (b === 0xcd) { const v = view.getUint16(s.offset, false); s.offset += 2; return v; }
  if (b === 0xce) { const v = view.getUint32(s.offset, false); s.offset += 4; return v; }
  if (b === 0xd0) { const v = view.getInt8(s.offset); s.offset += 1; return v; }
  if (b === 0xd1) { const v = view.getInt16(s.offset, false); s.offset += 2; return v; }
  if (b === 0xd2) { const v = view.getInt32(s.offset, false); s.offset += 4; return v; }
  if (b === 0xd9) return readStr(bytes, s, bytes[s.offset++]);
  if (b === 0xda) { const len = view.getUint16(s.offset, false); s.offset += 2; return readStr(bytes, s, len); }
  if (b === 0xdb) { const len = view.getUint32(s.offset, false); s.offset += 4; return readStr(bytes, s, len); }
  if (b === 0xdc) { const len = view.getUint16(s.offset, false); s.offset += 2; return readArr(bytes, view, s, len); }
  if (b === 0xdd) { const len = view.getUint32(s.offset, false); s.offset += 4; return readArr(bytes, view, s, len); }
  if (b === 0xde) { const len = view.getUint16(s.offset, false); s.offset += 2; return readMap(bytes, view, s, len); }
  if (b === 0xdf) { const len = view.getUint32(s.offset, false); s.offset += 4; return readMap(bytes, view, s, len); }
  throw new Error(`Unsupported MessagePack byte 0x${b.toString(16)}`);
}

function readStr(bytes: Uint8Array, s: { offset: number }, len: number): string {
  const str = new TextDecoder().decode(bytes.subarray(s.offset, s.offset + len));
  s.offset += len;
  return str;
}
function readArr(bytes: Uint8Array, view: DataView, s: { offset: number }, len: number): unknown[] {
  const arr: unknown[] = [];
  for (let i = 0; i < len; i++) arr.push(decodeMsgPack(bytes, view, s));
  return arr;
}
function readMap(bytes: Uint8Array, view: DataView, s: { offset: number }, len: number): Record<string, unknown> {
  const obj: Record<string, unknown> = {};
  for (let i = 0; i < len; i++) {
    const k = String(decodeMsgPack(bytes, view, s));
    obj[k] = decodeMsgPack(bytes, view, s);
  }
  return obj;
}

/* ---------------- 9. JSON <-> CBOR (Pure RFC 8949 Codec) ---------------- */

export function jsonToCbor(
  raw: string,
  encoding: 'hex' | 'base64'
): { output: string; byteSize: number; error?: string } {
  if (!raw.trim()) return { output: '', byteSize: 0 };
  try {
    const parsed = JSON.parse(raw);
    const out: number[] = [];
    encodeCbor(parsed, out);
    const bytes = new Uint8Array(out);
    return { output: bytesToOutput(bytes, encoding), byteSize: bytes.length };
  } catch (err) {
    return { output: '', byteSize: 0, error: err instanceof Error ? err.message : 'CBOR encode error' };
  }
}

export function cborToJson(
  raw: string,
  encoding: 'hex' | 'base64'
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const bytes = inputToBytes(raw, encoding);
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const state = { offset: 0 };
    const decoded = decodeCbor(bytes, view, state);
    return { output: JSON.stringify(decoded, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid CBOR input' };
  }
}

function writeCborHeader(major: number, len: number, out: number[]) {
  const m = major << 5;
  if (len < 24) out.push(m | len);
  else if (len <= 0xff) out.push(m | 24, len);
  else if (len <= 0xffff) out.push(m | 25, len >> 8, len & 0xff);
  else out.push(m | 26, (len >>> 24) & 0xff, (len >>> 16) & 0xff, (len >>> 8) & 0xff, len & 0xff);
}

function encodeCbor(val: unknown, out: number[]) {
  if (val === null || val === undefined) out.push(0xf6);
  else if (val === false) out.push(0xf4);
  else if (val === true) out.push(0xf5);
  else if (typeof val === 'number') {
    if (Number.isInteger(val) && val >= 0 && val <= 0xffffffff) {
      writeCborHeader(0, val, out);
    } else if (Number.isInteger(val) && val < 0 && -1 - val <= 0xffffffff) {
      writeCborHeader(1, -1 - val, out);
    } else {
      const buf = new ArrayBuffer(8);
      new DataView(buf).setFloat64(0, val, false);
      out.push(0xfb, ...new Uint8Array(buf));
    }
  } else if (typeof val === 'string') {
    const bytes = new TextEncoder().encode(val);
    writeCborHeader(3, bytes.length, out);
    for (const b of bytes) out.push(b);
  } else if (Array.isArray(val)) {
    writeCborHeader(4, val.length, out);
    for (const item of val) encodeCbor(item, out);
  } else if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    writeCborHeader(5, entries.length, out);
    for (const [k, v] of entries) {
      encodeCbor(k, out);
      encodeCbor(v, out);
    }
  }
}

function readCborLen(bytes: Uint8Array, view: DataView, s: { offset: number }, ai: number): number {
  if (ai < 24) return ai;
  if (ai === 24) return bytes[s.offset++];
  if (ai === 25) { const v = view.getUint16(s.offset, false); s.offset += 2; return v; }
  if (ai === 26) { const v = view.getUint32(s.offset, false); s.offset += 4; return v; }
  throw new Error(`Unsupported CBOR additional info ${ai}`);
}

function decodeCbor(bytes: Uint8Array, view: DataView, s: { offset: number }): unknown {
  if (s.offset >= bytes.length) throw new Error('Unexpected end of CBOR data');
  const initial = bytes[s.offset++];
  const major = initial >> 5;
  const ai = initial & 0x1f;

  if (major === 0) return readCborLen(bytes, view, s, ai);
  if (major === 1) return -1 - readCborLen(bytes, view, s, ai);
  if (major === 2) {
    const len = readCborLen(bytes, view, s, ai);
    const sub = bytes.subarray(s.offset, s.offset + len);
    s.offset += len;
    return bytesToOutput(sub, 'hex');
  }
  if (major === 3) {
    const len = readCborLen(bytes, view, s, ai);
    return readStr(bytes, s, len);
  }
  if (major === 4) {
    const len = readCborLen(bytes, view, s, ai);
    const arr: unknown[] = [];
    for (let i = 0; i < len; i++) arr.push(decodeCbor(bytes, view, s));
    return arr;
  }
  if (major === 5) {
    const len = readCborLen(bytes, view, s, ai);
    const obj: Record<string, unknown> = {};
    for (let i = 0; i < len; i++) {
      const k = String(decodeCbor(bytes, view, s));
      obj[k] = decodeCbor(bytes, view, s);
    }
    return obj;
  }
  if (major === 6) {
    readCborLen(bytes, view, s, ai); // skip tag number
    return decodeCbor(bytes, view, s);
  }
  if (major === 7) {
    if (ai === 20) return false;
    if (ai === 21) return true;
    if (ai === 22 || ai === 23) return null;
    if (ai === 26) { const v = view.getFloat32(s.offset, false); s.offset += 4; return v; }
    if (ai === 27) { const v = view.getFloat64(s.offset, false); s.offset += 8; return v; }
  }
  throw new Error(`Unsupported CBOR major=${major} ai=${ai}`);
}
