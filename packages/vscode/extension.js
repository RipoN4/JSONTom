const vscode = require('vscode');
const zlib = require('node:zlib');

function sortDeep(val) {
  if (Array.isArray(val)) return val.map(sortDeep);
  if (val && typeof val === 'object') {
    const out = {};
    for (const k of Object.keys(val).sort()) out[k] = sortDeep(val[k]);
    return out;
  }
  return val;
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

function flatten(val, prefix = '', out = {}) {
  if (val && typeof val === 'object') {
    if (Array.isArray(val)) val.forEach((v, i) => flatten(v, prefix ? `${prefix}.${i}` : String(i), out));
    else for (const [k, v] of Object.entries(val)) flatten(v, prefix ? `${prefix}.${k}` : k, out);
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

function convertCase(val, mode) {
  const words = (s) => s.replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/[_\-\s]+/g, ' ').trim().split(/\s+/).filter(Boolean).map((w) => w.toLowerCase());
  const fmt = (k) => {
    const w = words(k);
    if (!w.length) return k;
    return mode === 'snake' ? w.join('_') : w[0] + w.slice(1).map((x) => x[0].toUpperCase() + x.slice(1)).join('');
  };
  if (Array.isArray(val)) return val.map((v) => convertCase(v, mode));
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) out[fmt(k)] = convertCase(v, mode);
    return out;
  }
  return val;
}

function redact(val) {
  const keys = ['password', 'secret', 'token', 'apikey', 'api_key', 'email', 'phone', 'ssn', 'authorization'];
  if (Array.isArray(val)) return val.map(redact);
  if (val && typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      const low = k.toLowerCase();
      out[k] = keys.some((s) => low.includes(s)) && typeof v !== 'object' ? '[REDACTED]' : redact(v);
    }
    return out;
  }
  return val;
}

function toTs(val) {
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
  infer(val, 'Root');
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

function getTarget(editor) {
  const sel = editor.selection;
  if (!sel.isEmpty) return { range: sel, text: editor.document.getText(sel) };
  const full = new vscode.Range(
    editor.document.positionAt(0),
    editor.document.positionAt(editor.document.getText().length)
  );
  return { range: full, text: editor.document.getText() };
}

function replaceWithJsonTransform(fn, rawTransform = false) {
  const editor = vscode.window.activeTextEditor;
  if (!editor) return;
  const { range, text } = getTarget(editor);
  try {
    const next = rawTransform ? fn(text) : fn(JSON.parse(text));
    editor.edit((eb) => eb.replace(range, next));
  } catch (err) {
    vscode.window.showErrorMessage(`JSON TOM: ${err.message}`);
  }
}

async function openBeside(language, content) {
  const doc = await vscode.workspace.openTextDocument({ language, content });
  await vscode.window.showTextDocument(doc, vscode.ViewColumn.Beside);
}

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('jsontom.formatSort', () =>
      replaceWithJsonTransform((d) => JSON.stringify(sortDeep(d), null, 2))
    ),
    vscode.commands.registerCommand('jsontom.minify', () =>
      replaceWithJsonTransform((d) => JSON.stringify(d))
    ),
    vscode.commands.registerCommand('jsontom.autoFix', () =>
      replaceWithJsonTransform((raw) => JSON.stringify(JSON.parse(repairJson(raw)), null, 2), true)
    ),
    vscode.commands.registerCommand('jsontom.flatten', () =>
      replaceWithJsonTransform((d) => JSON.stringify(flatten(d), null, 2))
    ),
    vscode.commands.registerCommand('jsontom.unflatten', () =>
      replaceWithJsonTransform((d) => JSON.stringify(unflatten(d), null, 2))
    ),
    vscode.commands.registerCommand('jsontom.keysCamel', () =>
      replaceWithJsonTransform((d) => JSON.stringify(convertCase(d, 'camel'), null, 2))
    ),
    vscode.commands.registerCommand('jsontom.keysSnake', () =>
      replaceWithJsonTransform((d) => JSON.stringify(convertCase(d, 'snake'), null, 2))
    ),
    vscode.commands.registerCommand('jsontom.redactPii', () =>
      replaceWithJsonTransform((d) => JSON.stringify(redact(d), null, 2))
    ),
    vscode.commands.registerCommand('jsontom.escapeToggle', () =>
      replaceWithJsonTransform((raw) => {
        const t = raw.trim();
        if (t.startsWith('"') && t.endsWith('"')) {
          const parsed = JSON.parse(t);
          return typeof parsed === 'string' ? parsed : JSON.stringify(parsed, null, 2);
        }
        return JSON.stringify(raw);
      }, true)
    ),
    vscode.commands.registerCommand('jsontom.toTypeScript', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      try { await openBeside('typescript', toTs(JSON.parse(getTarget(editor).text))); }
      catch (err) { vscode.window.showErrorMessage(`JSON TOM: ${err.message}`); }
    }),
    vscode.commands.registerCommand('jsontom.toCsv', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      try { await openBeside('plaintext', toCsv(JSON.parse(getTarget(editor).text))); }
      catch (err) { vscode.window.showErrorMessage(`JSON TOM: ${err.message}`); }
    }),
    vscode.commands.registerCommand('jsontom.decodeJwt', async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      try {
        const parts = getTarget(editor).text.trim().replace(/^Bearer\s+/i, '').split('.');
        if (parts.length < 2) throw new Error('Selection is not a valid JWT.');
        const dec = (p) => JSON.parse(Buffer.from(p.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
        await openBeside('json', JSON.stringify({ header: dec(parts[0]), payload: dec(parts[1]) }, null, 2));
      } catch (err) { vscode.window.showErrorMessage(`JSON TOM: ${err.message}`); }
    }),
    vscode.commands.registerCommand('jsontom.openWeb', () => {
      const editor = vscode.window.activeTextEditor;
      let hash = '';
      if (editor) {
        const buf = Buffer.from(getTarget(editor).text, 'utf8');
        if (buf.length > 0 && buf.length <= 22000) {
          const gz = zlib.gzipSync(buf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
          hash = `#z=g.${gz}`;
        }
      }
      vscode.env.openExternal(vscode.Uri.parse(`https://jsontom.com/json-formatter${hash}`));
    })
  );
}

function deactivate() {}
module.exports = { activate, deactivate };
