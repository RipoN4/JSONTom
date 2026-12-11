export type DiffKind = 'added' | 'removed' | 'modified' | 'type-changed';

export interface DiffEntry {
  path: string;
  kind: DiffKind;
  left?: unknown;
  right?: unknown;
}

export interface DiffSummary {
  entries: DiffEntry[];
  added: number;
  removed: number;
  modified: number;
  typeChanged: number;
  identical: boolean;
}

export function diffJsonValues(left: unknown, right: unknown): DiffSummary {
  const entries: DiffEntry[] = [];
  walkDiff(left, right, '$', entries);

  let added = 0;
  let removed = 0;
  let modified = 0;
  let typeChanged = 0;

  for (const e of entries) {
    if (e.kind === 'added') added++;
    else if (e.kind === 'removed') removed++;
    else if (e.kind === 'modified') modified++;
    else if (e.kind === 'type-changed') typeChanged++;
  }

  return {
    entries,
    added,
    removed,
    modified,
    typeChanged,
    identical: entries.length === 0,
  };
}

function valueType(v: unknown): string {
  if (v === null) return 'null';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

function walkDiff(
  left: unknown,
  right: unknown,
  path: string,
  entries: DiffEntry[]
): void {
  if (Object.is(left, right)) return;

  const lt = valueType(left);
  const rt = valueType(right);

  if (lt !== rt) {
    entries.push({ path, kind: 'type-changed', left, right });
    return;
  }

  if (lt === 'array') {
    const la = left as unknown[];
    const ra = right as unknown[];
    const maxLen = Math.max(la.length, ra.length);
    for (let i = 0; i < maxLen; i++) {
      const childPath = `${path}[${i}]`;
      if (i >= la.length) {
        entries.push({ path: childPath, kind: 'added', right: ra[i] });
      } else if (i >= ra.length) {
        entries.push({ path: childPath, kind: 'removed', left: la[i] });
      } else {
        walkDiff(la[i], ra[i], childPath, entries);
      }
    }
    return;
  }

  if (lt === 'object') {
    const lo = left as Record<string, unknown>;
    const ro = right as Record<string, unknown>;
    const keys = Array.from(new Set([...Object.keys(lo), ...Object.keys(ro)]));
    for (const key of keys) {
      const childPath = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key)
        ? `${path}.${key}`
        : `${path}[${JSON.stringify(key)}]`;
      const inLeft = Object.prototype.hasOwnProperty.call(lo, key);
      const inRight = Object.prototype.hasOwnProperty.call(ro, key);

      if (!inLeft && inRight) {
        entries.push({ path: childPath, kind: 'added', right: ro[key] });
      } else if (inLeft && !inRight) {
        entries.push({ path: childPath, kind: 'removed', left: lo[key] });
      } else {
        walkDiff(lo[key], ro[key], childPath, entries);
      }
    }
    return;
  }

  entries.push({ path, kind: 'modified', left, right });
}

export function previewValue(val: unknown): string {
  if (val === undefined) return '-';
  const str = JSON.stringify(val);
  if (str.length > 100) return `${str.slice(0, 97)}...`;
  return str;
}
