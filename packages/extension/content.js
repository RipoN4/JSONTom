(() => {
  const ct = (document.contentType || '').toLowerCase();
  const isJsonMime = ct.includes('json');
  const pre =
    document.body &&
    document.body.children.length === 1 &&
    document.body.firstElementChild?.tagName === 'PRE'
      ? document.body.firstElementChild
      : null;

  if (!isJsonMime && !pre) return;
  const rawText = (pre ? pre.textContent : document.body?.innerText || '').trim();
  if (!rawText || (!rawText.startsWith('{') && !rawText.startsWith('['))) return;

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return;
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

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function highlightJson(jsonStr, query) {
    const html = escapeHtml(jsonStr).replace(
      /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+-]?\d+)?)/g,
      (match) => {
        let cls = 'jt-num';
        if (match.startsWith('"')) cls = match.endsWith(':') ? 'jt-key' : 'jt-str';
        else if (match === 'true' || match === 'false') cls = 'jt-bool';
        else if (match === 'null') cls = 'jt-null';
        return `<span class="${cls}">${match}</span>`;
      }
    );
    if (!query) return html;
    const escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return html.replace(new RegExp(`(${escapedQ})(?![^<]*>)`, 'gi'), '<mark class="jt-mark">$1</mark>');
  }

  function toTypeScript(val) {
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
    infer(val, 'ApiResponse');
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

  function buildTreeDom(val, path, keyName, depth) {
    const wrap = document.createElement('div');
    wrap.className = 'jt-node';

    const row = document.createElement('div');
    row.className = 'jt-row';
    const isArr = Array.isArray(val);
    const isObj = val !== null && typeof val === 'object' && !isArr;

    if (isArr || isObj) {
      const toggle = document.createElement('button');
      toggle.className = 'jt-toggle';
      toggle.textContent = depth < 2 ? '▾' : '▸';
      row.appendChild(toggle);

      if (keyName !== null) {
        const k = document.createElement('span');
        k.className = 'jt-key';
        k.textContent = `"${keyName}"`;
        row.appendChild(k);
        row.appendChild(document.createTextNode(': '));
      }

      const count = isArr ? val.length : Object.keys(val).length;
      const badge = document.createElement('span');
      badge.className = 'jt-badge';
      badge.textContent = isArr ? `[${count}]` : `{${count}}`;
      row.appendChild(badge);

      const pathBtn = document.createElement('button');
      pathBtn.className = 'jt-path-btn';
      pathBtn.textContent = path;
      pathBtn.title = 'Click to copy JSONPath';
      pathBtn.onclick = () => {
        navigator.clipboard.writeText(path);
        pathBtn.textContent = 'Copied!';
        setTimeout(() => (pathBtn.textContent = path), 1100);
      };
      row.appendChild(pathBtn);
      wrap.appendChild(row);

      const children = document.createElement('div');
      children.className = 'jt-children';
      if (depth >= 2) children.style.display = 'none';

      let rendered = false;
      const renderChildren = () => {
        if (rendered) return;
        rendered = true;
        if (isArr) {
          val.forEach((item, i) => children.appendChild(buildTreeDom(item, `${path}[${i}]`, null, depth + 1)));
        } else {
          Object.entries(val).forEach(([k, v]) => {
            const p = /^[a-zA-Z_$][\w$]*$/.test(k) ? `${path}.${k}` : `${path}[${JSON.stringify(k)}]`;
            children.appendChild(buildTreeDom(v, p, k, depth + 1));
          });
        }
      };
      if (depth < 2) renderChildren();

      toggle.onclick = () => {
        const hidden = children.style.display === 'none';
        if (hidden) renderChildren();
        children.style.display = hidden ? 'block' : 'none';
        toggle.textContent = hidden ? '▾' : '▸';
      };
      wrap.appendChild(children);
    } else {
      const spacer = document.createElement('span');
      spacer.className = 'jt-spacer';
      row.appendChild(spacer);

      if (keyName !== null) {
        const k = document.createElement('span');
        k.className = 'jt-key';
        k.textContent = `"${keyName}"`;
        row.appendChild(k);
        row.appendChild(document.createTextNode(': '));
      }

      const vSpan = document.createElement('span');
      if (typeof val === 'string') { vSpan.className = 'jt-str'; vSpan.textContent = JSON.stringify(val); }
      else if (typeof val === 'number') { vSpan.className = 'jt-num'; vSpan.textContent = String(val); }
      else if (typeof val === 'boolean') { vSpan.className = 'jt-bool'; vSpan.textContent = String(val); }
      else { vSpan.className = 'jt-null'; vSpan.textContent = 'null'; }
      row.appendChild(vSpan);

      const pathBtn = document.createElement('button');
      pathBtn.className = 'jt-path-btn';
      pathBtn.textContent = path;
      pathBtn.title = 'Click to copy JSONPath';
      pathBtn.onclick = () => {
        navigator.clipboard.writeText(path);
        pathBtn.textContent = 'Copied!';
        setTimeout(() => (pathBtn.textContent = path), 1100);
      };
      row.appendChild(pathBtn);
      wrap.appendChild(row);
    }
    return wrap;
  }

  document.body.innerHTML = '';
  document.body.className = 'jt-body';

  const root = document.createElement('div');
  root.className = 'jt-app';
  root.innerHTML = `
    <header class="jt-bar">
      <div class="jt-left">
        <span class="jt-brand">JSON<span>TOM</span></span>
        <div class="jt-seg">
          <button type="button" data-mode="pretty" class="active">Formatted</button>
          <button type="button" data-mode="tree">Tree</button>
          <button type="button" data-mode="ts">TypeScript</button>
          <button type="button" data-mode="csv">CSV</button>
          <button type="button" data-mode="min">Minified</button>
          <button type="button" data-mode="raw">Raw</button>
        </div>
        <button type="button" id="jt-sort" class="jt-btn" title="Sort object keys A-Z">Sort A–Z</button>
        <input type="text" id="jt-search" class="jt-search" placeholder="Search in JSON..." />
      </div>
      <div class="jt-right">
        <span class="jt-meta">${(new Blob([rawText]).size / 1024).toFixed(1)} KB</span>
        <button type="button" id="jt-download" class="jt-btn">Download</button>
        <button type="button" id="jt-copy" class="jt-btn jt-primary">Copy</button>
        <a href="https://jsontom.com" target="_blank" rel="noopener" class="jt-link" title="70 more JSON tools on JSONTom.com">More Tools ↗</a>
      </div>
    </header>
    <div id="jt-stage" class="jt-stage"></div>
  `;
  document.body.appendChild(root);

  const stage = document.getElementById('jt-stage');
  const searchEl = document.getElementById('jt-search');
  const sortBtn = document.getElementById('jt-sort');
  let mode = 'pretty';
  let sorted = false;

  function activeData() {
    return sorted ? sortDeep(parsed) : parsed;
  }

  function activePlainText() {
    const d = activeData();
    if (mode === 'pretty') return JSON.stringify(d, null, 2);
    if (mode === 'min') return JSON.stringify(d);
    if (mode === 'ts') return toTypeScript(d);
    if (mode === 'csv') return toCsv(d);
    return rawText;
  }

  function render() {
    const q = searchEl.value.trim();
    if (mode === 'tree') {
      stage.innerHTML = '';
      const treeWrap = document.createElement('div');
      treeWrap.className = 'jt-tree';
      treeWrap.appendChild(buildTreeDom(activeData(), '$', null, 0));
      stage.appendChild(treeWrap);
      return;
    }
    const text = activePlainText();
    const preEl = document.createElement('pre');
    preEl.className = 'jt-code';
    if (mode === 'pretty') preEl.innerHTML = highlightJson(text, q);
    else preEl.textContent = text;
    stage.innerHTML = '';
    stage.appendChild(preEl);
  }
  render();

  root.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      mode = btn.getAttribute('data-mode');
      root.querySelectorAll('[data-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      render();
    });
  });

  sortBtn.addEventListener('click', () => {
    sorted = !sorted;
    sortBtn.classList.toggle('active-btn', sorted);
    render();
  });

  searchEl.addEventListener('input', () => {
    if (mode === 'pretty') render();
  });

  const copyBtn = document.getElementById('jt-copy');
  copyBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(activePlainText()).then(() => {
      copyBtn.textContent = 'Copied';
      setTimeout(() => (copyBtn.textContent = 'Copy'), 1300);
    });
  });

  document.getElementById('jt-download').addEventListener('click', () => {
    const ext = mode === 'ts' ? 'ts' : mode === 'csv' ? 'csv' : 'json';
    const blob = new Blob([activePlainText()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `data.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  });
})();
