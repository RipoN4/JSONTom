#!/usr/bin/env node
import fs from 'node:fs';

const args = process.argv.slice(2);
const cmd = args[0];

function printHelp() {
  console.log(`JSON TOM CLI v1.0.0 — https://jsontom.com

Usage:
  npx jsontom <command> [file] [options]
  cat data.json | npx jsontom <command> [options]

Commands:
  format [file]        Pretty-print JSON (--indent 2|4|tab, --sort)
  minify [file]        Minify JSON to single line
  validate [file]      Validate strict RFC 8259 JSON (exit 0/1)
  sort [file]          Recursively sort object keys (--desc)
  flatten [file]       Flatten nested JSON to dot-notation
  unflatten [file]     Unflatten dot-notation JSON back to nested
  to-ts [file]         Generate TypeScript interfaces (--root Name)
  to-csv [file]        Convert JSON array to CSV
  redact [file]        Mask sensitive fields (password, token, email, apiKey)
  diff <a.json> <b.json>  Semantic diff ignoring whitespace & key order
  stats [file]         Print size, keys, nodes & max nesting depth

More tools (70+ in browser): https://jsontom.com`);
}

if (!cmd || cmd === '-h' || cmd === '--help') {
  printHelp();
  process.exit(0);
}

function getFlag(name, fallback) {
  const idx = args.indexOf(name);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith('-')) return args[idx + 1];
  return fallback;
}

function hasFlag(name) {
  return args.includes(name);
}

function positionalFiles() {
  const files = [];
  for (let i = 1; i < args.length; i++) {
    if (args[i].startsWith('-')) {
      if (args[i] === '--indent' || args[i] === '--root') i++;
      continue;
    }
    files.push(args[i]);
  }
  return files;
}

function readInput(filePath) {
  if (filePath) return fs.readFileSync(filePath, 'utf8');
  return fs.readFileSync(0, 'utf8');
}

function sortDeep(val, desc = false) {
  if (Array.isArray(val)) return val.map((v) => sortDeep(v, desc));
  if (val && typeof val === 'object') {
    const out = {};
    for (const k of Object.keys(val).sort((a, b) => (desc ? b.localeCompare(a) : a.localeCompare(b)))) {
      out[k] = sortDeep(val[k], desc);
    }
    return out;
  }
  return val;
}

function flatten(val, prefix = '', out = {}) {
  if (val && typeof val === 'object') {
    if (Array.isArray(val)) {
      val.forEach((item, i) => flatten(item, prefix ? `${prefix}.${i}` : String(i), out));
    } else {
      for (const [k, v] of Object.entries(val)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
    }
  } else {
    out[prefix] = val;
  }
  return out;
}

function unflatten(obj) {
  const root = {};
  for (const [flatKey, val] of Object.entries(obj)) {
    const parts = flatKey.split('.');
    let curr = root;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (i === parts.length - 1) curr[p] = val;
      else {
        if (!curr[p] || typeof curr[p] !== 'object') curr[p] = /^\d+$/.test(parts[i + 1]) ? [] : {};
        curr = curr[p];
      }
    }
  }
  return root;
}

function toTs(val, rootName = 'Root') {
  const defs = [];
  const used = new Set();
  const pascal = (s) => s.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/).map((w) => w[0]?.toUpperCase() + w.slice(1)).join('') || 'Item';
  const infer = (v, hint) => {
    if (v === null) return 'null';
    if (typeof v !== 'object') return typeof v;
    if (Array.isArray(v)) return v.length ? `${infer(v[0], hint + 'Item')}[]` : 'unknown[]';
    let name = pascal(hint);
    let n = 2;
    while (used.has(name)) name = `${pascal(hint)}${n++}`;
    used.add(name);
    const lines = Object.entries(v).map(([k, cv]) => `  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${infer(cv, k)};`);
    defs.unshift(`export interface ${name} {\n${lines.join('\n')}\n}`);
    return name;
  };
  infer(val, rootName);
  return defs.join('\n\n');
}

function toCsv(val) {
  const rows = (Array.isArray(val) ? val : [val]).map((r) => (r && typeof r === 'object' ? flatten(r) : { value: r }));
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.map(esc).join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\n');
}

function redact(val) {
  const sensitive = ['password', 'secret', 'token', 'apikey', 'api_key', 'email', 'phone', 'ssn', 'authorization'];
  if (Array.isArray(val)) return val.map(redact);
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      const low = k.toLowerCase();
      out[k] = sensitive.some((s) => low.includes(s)) && typeof v !== 'object' ? '[REDACTED]' : redact(v);
    }
    return out;
  }
  return val;
}

function diffValues(a, b, path = '$', out = []) {
  if (Object.is(a, b)) return out;
  if (a === null || b === null || typeof a !== typeof b || Array.isArray(a) !== Array.isArray(b)) {
    out.push({ path, kind: 'changed', left: a, right: b });
    return out;
  }
  if (Array.isArray(a)) {
    const max = Math.max(a.length, b.length);
    for (let i = 0; i < max; i++) {
      if (i >= a.length) out.push({ path: `${path}[${i}]`, kind: 'added', right: b[i] });
      else if (i >= b.length) out.push({ path: `${path}[${i}]`, kind: 'removed', left: a[i] });
      else diffValues(a[i], b[i], `${path}[${i}]`, out);
    }
    return out;
  }
  if (typeof a === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const p = `${path}.${k}`;
      if (!(k in a)) out.push({ path: p, kind: 'added', right: b[k] });
      else if (!(k in b)) out.push({ path: p, kind: 'removed', left: a[k] });
      else diffValues(a[k], b[k], p, out);
    }
    return out;
  }
  out.push({ path, kind: 'modified', left: a, right: b });
  return out;
}

try {
  const files = positionalFiles();

  if (cmd === 'diff') {
    if (files.length < 2) {
      console.error('Usage: jsontom diff <fileA.json> <fileB.json>');
      process.exit(1);
    }
    const a = JSON.parse(fs.readFileSync(files[0], 'utf8'));
    const b = JSON.parse(fs.readFileSync(files[1], 'utf8'));
    const diffs = diffValues(a, b);
    console.log(JSON.stringify(diffs, null, 2));
    process.exit(diffs.length === 0 ? 0 : 1);
  }

  const raw = readInput(files[0]);
  const parsed = JSON.parse(raw);

  if (cmd === 'validate') {
    console.log('Valid RFC 8259 JSON');
  } else if (cmd === 'format') {
    const indArg = getFlag('--indent', '2');
    const space = indArg === 'tab' ? '\t' : Number(indArg) || 2;
    const data = hasFlag('--sort') ? sortDeep(parsed) : parsed;
    console.log(JSON.stringify(data, null, space));
  } else if (cmd === 'minify') {
    console.log(JSON.stringify(parsed));
  } else if (cmd === 'sort') {
    console.log(JSON.stringify(sortDeep(parsed, hasFlag('--desc')), null, 2));
  } else if (cmd === 'flatten') {
    console.log(JSON.stringify(flatten(parsed), null, 2));
  } else if (cmd === 'unflatten') {
    console.log(JSON.stringify(unflatten(parsed), null, 2));
  } else if (cmd === 'to-ts') {
    console.log(toTs(parsed, getFlag('--root', 'Root')));
  } else if (cmd === 'to-csv') {
    console.log(toCsv(parsed));
  } else if (cmd === 'redact') {
    console.log(JSON.stringify(redact(parsed), null, 2));
  } else if (cmd === 'stats') {
    const rawBytes = Buffer.byteLength(raw, 'utf8');
    const minBytes = Buffer.byteLength(JSON.stringify(parsed), 'utf8');
    let keys = 0, maxDepth = 0;
    const walk = (v, d) => {
      if (d > maxDepth) maxDepth = d;
      if (Array.isArray(v)) v.forEach((x) => walk(x, d + 1));
      else if (v && typeof v === 'object') {
        const ks = Object.keys(v);
        keys += ks.length;
        ks.forEach((k) => walk(v[k], d + 1));
      }
    };
    walk(parsed, 0);
    console.log(JSON.stringify({ rawBytes, minifiedBytes: minBytes, keys, maxDepth }, null, 2));
  } else {
    console.error(`Unknown command: ${cmd}`);
    printHelp();
    process.exit(1);
  }
} catch (err) {
  console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
}
