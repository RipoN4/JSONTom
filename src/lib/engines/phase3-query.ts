/* ---------------- JSONPath Evaluator ---------------- */

export function evaluateJsonPath(
  raw: string,
  expr: string
): { output: string; matchCount: number; error?: string } {
  if (!raw.trim()) return { output: '', matchCount: 0 };
  try {
    const root = JSON.parse(raw);
    const q = expr.trim();
    if (!q || q === '$') {
      return { output: JSON.stringify(root, null, 2), matchCount: 1 };
    }
    if (!q.startsWith('$')) {
      return { output: '', matchCount: 0, error: 'JSONPath expression must start with $' };
    }

    const tokens = tokenizeJsonPath(q.slice(1));
    let current: unknown[] = [root];

    for (const tok of tokens) {
      const next: unknown[] = [];
      for (const node of current) {
        if (tok.type === 'recursive') {
          collectRecursive(node, tok.key, next);
        } else if (tok.type === 'wildcard') {
          if (Array.isArray(node)) next.push(...node);
          else if (node && typeof node === 'object') next.push(...Object.values(node));
        } else if (tok.type === 'prop') {
          if (node && typeof node === 'object' && !Array.isArray(node) && tok.key in (node as Record<string, unknown>)) {
            next.push((node as Record<string, unknown>)[tok.key]);
          }
        } else if (tok.type === 'index') {
          if (Array.isArray(node)) {
            const idx = tok.index < 0 ? node.length + tok.index : tok.index;
            if (idx >= 0 && idx < node.length) next.push(node[idx]);
          }
        } else if (tok.type === 'slice') {
          if (Array.isArray(node)) {
            next.push(...node.slice(tok.start, tok.end));
          }
        } else if (tok.type === 'filter') {
          if (Array.isArray(node)) {
            for (const item of node) {
              if (matchesFilter(item, tok.expr)) next.push(item);
            }
          }
        }
      }
      current = next;
    }

    return {
      output: JSON.stringify(current, null, 2),
      matchCount: current.length,
    };
  } catch (err) {
    return { output: '', matchCount: 0, error: err instanceof Error ? err.message : 'Query error' };
  }
}

type PathToken =
  | { type: 'prop'; key: string }
  | { type: 'recursive'; key: string }
  | { type: 'wildcard' }
  | { type: 'index'; index: number }
  | { type: 'slice'; start?: number; end?: number }
  | { type: 'filter'; expr: string };

function tokenizeJsonPath(str: string): PathToken[] {
  const tokens: PathToken[] = [];
  let i = 0;
  while (i < str.length) {
    if (str.startsWith('..', i)) {
      i += 2;
      let key = '';
      while (i < str.length && str[i] !== '.' && str[i] !== '[') key += str[i++];
      tokens.push({ type: 'recursive', key: key || '*' });
    } else if (str[i] === '.') {
      i++;
      if (str[i] === '*') {
        tokens.push({ type: 'wildcard' });
        i++;
      } else {
        let key = '';
        while (i < str.length && str[i] !== '.' && str[i] !== '[') key += str[i++];
        if (key) tokens.push({ type: 'prop', key });
      }
    } else if (str[i] === '[') {
      const close = findClosingBracket(str, i);
      const inner = str.slice(i + 1, close).trim();
      i = close + 1;
      if (inner === '*') {
        tokens.push({ type: 'wildcard' });
      } else if (inner.startsWith('?(') && inner.endsWith(')')) {
        tokens.push({ type: 'filter', expr: inner.slice(2, -1).trim() });
      } else if ((inner.startsWith("'") && inner.endsWith("'")) || (inner.startsWith('"') && inner.endsWith('"'))) {
        tokens.push({ type: 'prop', key: inner.slice(1, -1) });
      } else if (inner.includes(':')) {
        const [s, e] = inner.split(':');
        tokens.push({
          type: 'slice',
          start: s.trim() ? Number(s.trim()) : undefined,
          end: e.trim() ? Number(e.trim()) : undefined,
        });
      } else if (/^-?\d+$/.test(inner)) {
        tokens.push({ type: 'index', index: Number(inner) });
      }
    } else {
      i++;
    }
  }
  return tokens;
}

function findClosingBracket(str: string, start: number): number {
  let depth = 0;
  for (let i = start; i < str.length; i++) {
    if (str[i] === '[') depth++;
    else if (str[i] === ']') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return str.length;
}

function collectRecursive(node: unknown, key: string, out: unknown[]) {
  if (node === null || typeof node !== 'object') return;
  if (Array.isArray(node)) {
    for (const item of node) {
      if (key === '*') out.push(item);
      collectRecursive(item, key, out);
    }
  } else {
    for (const [k, v] of Object.entries(node as Record<string, unknown>)) {
      if (key === '*' || k === key) out.push(v);
      collectRecursive(v, key, out);
    }
  }
}

function matchesFilter(item: unknown, expr: string): boolean {
  if (!item || typeof item !== 'object') return false;
  const obj = item as Record<string, unknown>;
  const m = expr.match(/^@\.([a-zA-Z0-9_.-]+)\s*(==|!=|>=|<=|>|<)\s*(.+)$/);
  if (m) {
    const [, field, op, rawTarget] = m;
    const actual = getByDot(obj, field);
    const target = parseLiteral(rawTarget.trim());
    if (op === '==') return actual == target;
    if (op === '!=') return actual != target;
    if (op === '>') return Number(actual) > Number(target);
    if (op === '<') return Number(actual) < Number(target);
    if (op === '>=') return Number(actual) >= Number(target);
    if (op === '<=') return Number(actual) <= Number(target);
  }
  const exists = expr.match(/^@\.([a-zA-Z0-9_.-]+)$/);
  if (exists) return Boolean(getByDot(obj, exists[1]));
  return false;
}

function getByDot(obj: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && !Array.isArray(acc)) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function parseLiteral(str: string): unknown {
  if ((str.startsWith("'") && str.endsWith("'")) || (str.startsWith('"') && str.endsWith('"'))) {
    return str.slice(1, -1);
  }
  if (str === 'true') return true;
  if (str === 'false') return false;
  if (str === 'null') return null;
  if (!Number.isNaN(Number(str))) return Number(str);
  return str;
}

/* ---------------- JMESPath Evaluator (AWS / Azure CLI subset) ---------------- */

export function evaluateJmesPath(
  raw: string,
  expr: string
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const data = JSON.parse(raw);
    const q = expr.trim();
    if (!q || q === '@') return { output: JSON.stringify(data, null, 2) };
    // Map common JMESPath syntax cleanly onto our evaluator
    const normalized = q
      .replace(/\[\*\](?=\.)/g, '[*]')
      .replace(/\[\?([^\]]+)\]/g, (_, cond) => `[?(@.${cond.trim().replace(/^@?\./, '')})]`);
    const jp = normalized.startsWith('$') ? normalized : normalized.startsWith('[') ? `$${normalized}` : `$.${normalized}`;
    const res = evaluateJsonPath(raw, jp);
    if (res.error) return { output: '', error: res.error };
    const parsed = JSON.parse(res.output);
    const unwrapped = Array.isArray(parsed) && parsed.length === 1 && !q.includes('[*]') && !q.includes('[?') ? parsed[0] : parsed;
    return { output: JSON.stringify(unwrapped, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'JMESPath error' };
  }
}

/* ---------------- jq-style Pipeline Evaluator ---------------- */

export function evaluateJqPipeline(
  raw: string,
  pipeline: string
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    let val: unknown = JSON.parse(raw);
    const stages = pipeline
      .split('|')
      .map((s) => s.trim())
      .filter(Boolean);

    for (const stage of stages) {
      val = runJqStage(val, stage);
    }
    return { output: JSON.stringify(val, null, 2) };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'jq filter error' };
  }
}

function runJqStage(val: unknown, stage: string): unknown {
  if (stage === '.') return val;
  if (stage === 'keys') {
    if (val && typeof val === 'object') return Object.keys(val).sort();
    throw new Error('keys requires an object or array');
  }
  if (stage === 'length') {
    if (Array.isArray(val) || typeof val === 'string') return val.length;
    if (val && typeof val === 'object') return Object.keys(val).length;
    return 0;
  }
  if (stage === 'reverse') {
    if (Array.isArray(val)) return [...val].reverse();
    throw new Error('reverse requires an array');
  }
  if (stage === 'unique') {
    if (Array.isArray(val)) {
      const seen = new Set<string>();
      return val.filter((x) => {
        const k = JSON.stringify(x);
        if (seen.has(k)) return false;
        seen.add(k);
        return true;
      });
    }
    throw new Error('unique requires an array');
  }
  if (stage === 'flatten') {
    if (Array.isArray(val)) return val.flat();
    throw new Error('flatten requires an array');
  }
  if (stage === 'type') {
    if (val === null) return 'null';
    if (Array.isArray(val)) return 'array';
    return typeof val;
  }

  // map(...)
  const mapMatch = stage.match(/^map\((.+)\)$/);
  if (mapMatch) {
    if (!Array.isArray(val)) throw new Error('map() requires an array');
    const inner = mapMatch[1].trim();
    if (inner.startsWith('select(')) {
      const cond = inner.slice(7, -1).trim();
      return val.filter((item) => evalJqCondition(item, cond));
    }
    return val.map((item) => runJqStage(item, inner));
  }

  // sort_by(.field)
  const sortMatch = stage.match(/^sort_by\(\.([a-zA-Z0-9_.-]+)\)$/);
  if (sortMatch) {
    if (!Array.isArray(val)) throw new Error('sort_by() requires an array');
    const field = sortMatch[1];
    return [...val].sort((a, b) => {
      const av = getByDot(a, field);
      const bv = getByDot(b, field);
      if (typeof av === 'number' && typeof bv === 'number') return av - bv;
      return String(av ?? '').localeCompare(String(bv ?? ''));
    });
  }

  // .[] array unwrap or property access like .users[0].name
  if (stage.startsWith('.')) {
    const expr = stage.slice(1);
    if (!expr) return val;
    if (expr === '[]') return Array.isArray(val) ? val : Object.values(val as Record<string, unknown>);
    const jp = `$${stage.replace(/\[\]/g, '[*]')}`;
    const res = evaluateJsonPath(JSON.stringify(val), jp);
    if (res.error) throw new Error(res.error);
    const arr = JSON.parse(res.output);
    return stage.includes('[]') ? arr : arr[0] ?? null;
  }

  throw new Error(`Unsupported jq expression: ${stage}`);
}

function evalJqCondition(item: unknown, cond: string): boolean {
  const m = cond.match(/^\.([a-zA-Z0-9_.-]+)\s*(==|!=|>=|<=|>|<)\s*(.+)$/);
  if (m) {
    const [, field, op, rawTarget] = m;
    const actual = getByDot(item, field);
    const target = parseLiteral(rawTarget.trim());
    if (op === '==') return actual == target;
    if (op === '!=') return actual != target;
    if (op === '>') return Number(actual) > Number(target);
    if (op === '<') return Number(actual) < Number(target);
    if (op === '>=') return Number(actual) >= Number(target);
    if (op === '<=') return Number(actual) <= Number(target);
  }
  if (cond.startsWith('.')) return Boolean(getByDot(item, cond.slice(1)));
  return false;
}

/* ---------------- Size & Structure Analyzer ---------------- */

export interface BranchWeight {
  key: string;
  bytes: number;
  percent: number;
  type: string;
  children: number;
}

export interface StructureReport {
  rawBytes: number;
  minifiedBytes: number;
  estGzipBytes: number;
  totalNodes: number;
  totalKeys: number;
  maxDepth: number;
  typeCounts: Record<string, number>;
  branches: BranchWeight[];
  duplicateStrings: { value: string; count: number; wastedBytes: number }[];
}

export function analyzePayloadStructure(raw: string): { report?: StructureReport; error?: string } {
  if (!raw.trim()) return {};
  try {
    const parsed = JSON.parse(raw);
    const rawBytes = new TextEncoder().encode(raw).length;
    const minified = JSON.stringify(parsed);
    const minifiedBytes = new TextEncoder().encode(minified).length;
    const estGzipBytes = Math.max(20, Math.round(minifiedBytes * 0.28));

    let totalNodes = 0;
    let totalKeys = 0;
    let maxDepth = 0;
    const typeCounts: Record<string, number> = { object: 0, array: 0, string: 0, number: 0, boolean: 0, null: 0 };
    const stringFreq = new Map<string, number>();

    const walk = (v: unknown, depth: number) => {
      totalNodes++;
      if (depth > maxDepth) maxDepth = depth;
      if (v === null) {
        typeCounts.null++;
      } else if (Array.isArray(v)) {
        typeCounts.array++;
        for (const item of v) walk(item, depth + 1);
      } else if (typeof v === 'object') {
        typeCounts.object++;
        const entries = Object.entries(v as Record<string, unknown>);
        totalKeys += entries.length;
        for (const [, child] of entries) walk(child, depth + 1);
      } else {
        typeCounts[typeof v] = (typeCounts[typeof v] ?? 0) + 1;
        if (typeof v === 'string' && v.length >= 6) {
          stringFreq.set(v, (stringFreq.get(v) ?? 0) + 1);
        }
      }
    };
    walk(parsed, 0);

    const branches: BranchWeight[] = [];
    if (parsed && typeof parsed === 'object') {
      const entries = Array.isArray(parsed)
        ? parsed.slice(0, 30).map((v, i) => [`[${i}]`, v] as [string, unknown])
        : Object.entries(parsed as Record<string, unknown>);

      for (const [k, v] of entries) {
        const b = new TextEncoder().encode(JSON.stringify(v)).length;
        branches.push({
          key: k,
          bytes: b,
          percent: minifiedBytes > 0 ? Math.round((b / minifiedBytes) * 1000) / 10 : 0,
          type: v === null ? 'null' : Array.isArray(v) ? `array[${v.length}]` : typeof v,
          children: Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.keys(v).length : 0,
        });
      }
      branches.sort((a, b) => b.bytes - a.bytes);
    }

    const duplicateStrings = Array.from(stringFreq.entries())
      .filter(([, c]) => c > 1)
      .map(([value, count]) => ({ value, count, wastedBytes: value.length * (count - 1) }))
      .sort((a, b) => b.wastedBytes - a.wastedBytes)
      .slice(0, 10);

    return {
      report: {
        rawBytes,
        minifiedBytes,
        estGzipBytes,
        totalNodes,
        totalKeys,
        maxDepth,
        typeCounts,
        branches: branches.slice(0, 20),
        duplicateStrings,
      },
    };
  } catch (err) {
    return { error: err instanceof Error ? err.message : 'Invalid JSON' };
  }
}
