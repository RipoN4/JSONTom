const editor = document.getElementById('editor');
const statusEl = document.getElementById('status');

function setStatus(msg, tone = '') {
  statusEl.textContent = msg;
  statusEl.className = `status ${tone}`;
}

function sortDeep(v) {
  if (Array.isArray(v)) return v.map(sortDeep);
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).sort()) o[k] = sortDeep(v[k]);
    return o;
  }
  return v;
}

function repairJson(raw) {
  return raw
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1')
    .replace(/\bTrue\b/g, 'true')
    .replace(/\bFalse\b/g, 'false')
    .replace(/\bNone\b/g, 'null')
    .replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_, s) => `"${s.replace(/"/g, '\\"')}"`)
    .replace(/([{,]\s*)([a-zA-Z_$][\w$]*)(\s*:)/g, '$1"$2"$3')
    .replace(/,\s*([}\]])/g, '$1');
}

function toTs(val) {
  const defs = [];
  const used = new Set();
  const pascal = (s) =>
    s.replace(/[^a-zA-Z0-9]+/g, ' ').trim().split(/\s+/).map((w) => w[0]?.toUpperCase() + w.slice(1)).join('') || 'Item';
  const infer = (v, hint) => {
    if (v === null) return 'null';
    if (typeof v !== 'object') return typeof v;
    if (Array.isArray(v)) return v.length ? `${infer(v[0], hint + 'Item')}[]` : 'unknown[]';
    let name = pascal(hint);
    let n = 2;
    while (used.has(name)) name = `${pascal(hint)}${n++}`;
    used.add(name);
    const lines = Object.entries(v).map(
      ([k, cv]) => `  ${/^[a-zA-Z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${infer(cv, k)};`
    );
    defs.unshift(`export interface ${name} {\n${lines.join('\n')}\n}`);
    return name;
  };
  infer(val, 'Root');
  return defs.join('\n\n');
}

function toCsv(val) {
  const flat = (o, p = '', r = {}) => {
    for (const [k, v] of Object.entries(o)) {
      const key = p ? `${p}.${k}` : k;
      if (v && typeof v === 'object' && !Array.isArray(v)) flat(v, key, r);
      else r[key] = Array.isArray(v) ? JSON.stringify(v) : v ?? '';
    }
    return r;
  };
  const rows = (Array.isArray(val) ? val : [val]).map((x) => (x && typeof x === 'object' ? flat(x) : { value: x }));
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const esc = (v) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.map(esc).join(','), ...rows.map((r) => headers.map((h) => esc(r[h])).join(','))].join('\n');
}

document.getElementById('btn-format').addEventListener('click', () => {
  try {
    editor.value = JSON.stringify(JSON.parse(editor.value), null, 2);
    setStatus('Valid JSON formatted', 'ok');
  } catch (e) { setStatus(e.message, 'err'); }
});

document.getElementById('btn-minify').addEventListener('click', () => {
  try {
    const before = editor.value.length;
    editor.value = JSON.stringify(JSON.parse(editor.value));
    const saved = before > 0 ? Math.max(0, Math.round(((before - editor.value.length) / before) * 100)) : 0;
    setStatus(`Minified (-${saved}% smaller)`, 'ok');
  } catch (e) { setStatus(e.message, 'err'); }
});

document.getElementById('btn-fix').addEventListener('click', () => {
  try {
    editor.value = JSON.stringify(JSON.parse(repairJson(editor.value)), null, 2);
    setStatus('Broken JSON auto-repaired', 'ok');
  } catch (e) { setStatus(`Could not repair: ${e.message}`, 'err'); }
});

document.getElementById('btn-sort').addEventListener('click', () => {
  try {
    editor.value = JSON.stringify(sortDeep(JSON.parse(editor.value)), null, 2);
    setStatus('Keys sorted A–Z recursively', 'ok');
  } catch (e) { setStatus(e.message, 'err'); }
});

document.getElementById('btn-ts').addEventListener('click', () => {
  try {
    editor.value = toTs(JSON.parse(editor.value));
    setStatus('Converted to TypeScript interfaces', 'ok');
  } catch (e) { setStatus(e.message, 'err'); }
});

document.getElementById('btn-csv').addEventListener('click', () => {
  try {
    editor.value = toCsv(JSON.parse(editor.value));
    setStatus('Converted to CSV', 'ok');
  } catch (e) { setStatus(e.message, 'err'); }
});

document.getElementById('btn-escape').addEventListener('click', () => {
  const raw = editor.value.trim();
  if (!raw) return;
  try {
    if (raw.startsWith('"') && raw.endsWith('"')) {
      const inner = JSON.parse(raw);
      editor.value = typeof inner === 'string' ? inner : JSON.stringify(inner, null, 2);
      setStatus('Unescaped JSON string', 'ok');
    } else {
      editor.value = JSON.stringify(raw);
      setStatus('Escaped as JSON string', 'ok');
    }
  } catch (e) { setStatus(e.message, 'err'); }
});

document.getElementById('btn-jwt').addEventListener('click', () => {
  try {
    const parts = editor.value.trim().replace(/^Bearer\s+/i, '').split('.');
    if (parts.length < 2) throw new Error('Paste a valid JWT (header.payload.sig)');
    const dec = (p) => {
      let b = p.replace(/-/g, '+').replace(/_/g, '/');
      while (b.length % 4 !== 0) b += '=';
      return JSON.parse(atob(b));
    };
    const header = dec(parts[0]);
    const payload = dec(parts[1]);
    editor.value = JSON.stringify({ header, payload }, null, 2);
    setStatus(payload.exp ? `Decoded JWT (exp: ${new Date(payload.exp * 1000).toISOString()})` : 'Decoded JWT', 'ok');
  } catch (e) { setStatus(e.message, 'err'); }
});

document.getElementById('btn-paste').addEventListener('click', async () => {
  try {
    editor.value = await navigator.clipboard.readText();
    setStatus('Pasted from clipboard', 'ok');
  } catch { setStatus('Clipboard paste blocked', 'err'); }
});

document.getElementById('btn-copy').addEventListener('click', () => {
  if (!editor.value) return;
  navigator.clipboard.writeText(editor.value).then(() => setStatus('Copied to clipboard', 'ok'));
});

document.getElementById('btn-clear').addEventListener('click', () => {
  editor.value = '';
  setStatus('Cleared');
});
