const BASE_URL = 'https://jsontom.com';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'jsontom-root',
    title: 'JSON TOM',
    contexts: ['selection'],
  });

  const items = [
    { id: 'local:format', title: 'Format & Copy JSON' },
    { id: 'local:minify', title: 'Minify & Copy JSON' },
    { id: 'local:fix', title: 'Auto-Fix Broken JSON & Copy' },
    { id: 'local:ts', title: 'Convert to TypeScript & Copy' },
    { id: 'local:jwt', title: 'Decode JWT Payload & Copy' },
    { id: 'web:open', title: 'Open in JSONTom.com (Diff / Visual Tools)' },
  ];

  for (const item of items) {
    chrome.contextMenus.create({
      id: item.id,
      parentId: 'jsontom-root',
      title: item.title,
      contexts: ['selection'],
    });
  }
});

async function encodeHashPayload(text) {
  const bytes = new TextEncoder().encode(text);
  if (bytes.length > 22000) return '';
  try {
    const cs = new CompressionStream('gzip');
    const writer = cs.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const compressed = new Uint8Array(await new Response(cs.readable).arrayBuffer());
    let bin = '';
    for (const b of compressed) bin += String.fromCharCode(b);
    return `#z=g.${btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}`;
  } catch {
    return '';
  }
}

function runLocalActionInTab(action, selectedText) {
  function toast(msg, isError) {
    const el = document.createElement('div');
    el.textContent = msg;
    Object.assign(el.style, {
      position: 'fixed',
      bottom: '20px',
      right: '20px',
      zIndex: '2147483647',
      padding: '10px 14px',
      borderRadius: '8px',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
      fontSize: '12px',
      background: isError ? '#450a0a' : '#11131a',
      color: isError ? '#fca5a5' : '#6ee7b7',
      border: `1px solid ${isError ? '#991b1b' : '#272c3d'}`,
      boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
    });
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2400);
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

  try {
    let out = '';
    if (action === 'local:format') {
      out = JSON.stringify(JSON.parse(selectedText), null, 2);
    } else if (action === 'local:minify') {
      out = JSON.stringify(JSON.parse(selectedText));
    } else if (action === 'local:fix') {
      out = JSON.stringify(JSON.parse(repairJson(selectedText)), null, 2);
    } else if (action === 'local:ts') {
      out = toTs(JSON.parse(selectedText));
    } else if (action === 'local:jwt') {
      const parts = selectedText.trim().replace(/^Bearer\s+/i, '').split('.');
      if (parts.length < 2) throw new Error('Invalid JWT');
      let b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4 !== 0) b64 += '=';
      out = JSON.stringify(JSON.parse(atob(b64)), null, 2);
    }
    navigator.clipboard.writeText(out).then(
      () => toast('JSON TOM: Result copied to clipboard', false),
      () => toast('JSON TOM: Clipboard access denied', true)
    );
  } catch (err) {
    toast(`JSON TOM: ${err.message}`, true);
  }
}

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const id = String(info.menuItemId || '');
  const selected = (info.selectionText || '').trim();
  if (!selected) return;

  if (id === 'web:open') {
    const hash = await encodeHashPayload(selected);
    chrome.tabs.create({ url: `${BASE_URL}/json-formatter${hash}` });
    return;
  }

  if (id.startsWith('local:') && tab?.id) {
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: runLocalActionInTab,
      args: [id, selected],
    });
  }
});
