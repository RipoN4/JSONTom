export function sortJsonKeys(value: unknown, order: 'asc' | 'desc' = 'asc'): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => sortJsonKeys(item, order));
  }
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort((a, b) =>
      order === 'asc' ? a.localeCompare(b) : b.localeCompare(a)
    );
    const sorted: Record<string, unknown> = {};
    for (const key of keys) {
      sorted[key] = sortJsonKeys(obj[key], order);
    }
    return sorted;
  }
  return value;
}

export function formatJson(
  raw: string,
  options: { indent: '2' | '4' | 'tab'; sortKeys: 'none' | 'asc' | 'desc' }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    let parsed = JSON.parse(raw);
    if (options.sortKeys !== 'none') {
      parsed = sortJsonKeys(parsed, options.sortKeys);
    }
    const space = options.indent === 'tab' ? '\t' : Number(options.indent);
    return { output: JSON.stringify(parsed, null, space) };
  } catch (err) {
    return {
      output: '',
      error: err instanceof Error ? err.message : 'Invalid JSON',
    };
  }
}

export function minifyJson(raw: string): {
  output: string;
  inputBytes: number;
  outputBytes: number;
  savedPercent: number;
  error?: string;
} {
  const inputBytes = new TextEncoder().encode(raw).length;
  if (!raw.trim()) {
    return { output: '', inputBytes: 0, outputBytes: 0, savedPercent: 0 };
  }
  try {
    const output = JSON.stringify(JSON.parse(raw));
    const outputBytes = new TextEncoder().encode(output).length;
    const savedPercent =
      inputBytes > 0 ? Math.max(0, Math.round(((inputBytes - outputBytes) / inputBytes) * 100)) : 0;
    return { output, inputBytes, outputBytes, savedPercent };
  } catch (err) {
    return {
      output: '',
      inputBytes,
      outputBytes: 0,
      savedPercent: 0,
      error: err instanceof Error ? err.message : 'Invalid JSON',
    };
  }
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  line: number;
  column: number;
  message: string;
  hint: string;
}

export function validateJsonDetailed(raw: string): {
  valid: boolean;
  issues: ValidationIssue[];
} {
  if (!raw.trim()) return { valid: true, issues: [] };

  const issues: ValidationIssue[] = [];

  try {
    JSON.parse(raw);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax';
    const loc = getErrorLineCol(raw, msg);
    issues.push({
      severity: 'error',
      line: loc.line,
      column: loc.column,
      message: msg.replace(/^JSON\.parse:\s*/i, ''),
      hint: inferFixHint(raw, msg),
    });
    return { valid: false, issues };
  }

  // Check for duplicate keys in raw text (heuristic on same-level lines)
  const duplicateWarnings = findDuplicateKeys(raw);
  issues.push(...duplicateWarnings);

  return { valid: true, issues };
}

function getErrorLineCol(text: string, message: string): { line: number; column: number } {
  const lc = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lc) return { line: Number(lc[1]), column: Number(lc[2]) };
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const slice = text.slice(0, pos);
    const lines = slice.split(/\r\n|\r|\n/);
    return { line: lines.length, column: lines[lines.length - 1].length + 1 };
  }
  return { line: 1, column: 1 };
}

function inferFixHint(raw: string, msg: string): string {
  const lower = msg.toLowerCase();
  if (/,\s*[}\]]/.test(raw)) {
    return 'Trailing comma detected before a closing } or ]. RFC 8259 JSON forbids trailing commas.';
  }
  if (/'[^']*'\s*:/.test(raw) || /:\s*'[^']*'/.test(raw)) {
    return 'Single quotes detected. JSON requires double quotes (") for all keys and string values.';
  }
  if (/\/\/|\/\*/.test(raw)) {
    return 'Comments (// or /* */) are not allowed in standard JSON. Remove them or use Auto-Fixer.';
  }
  if (lower.includes('unexpected end')) {
    return 'The JSON ends abruptly—likely a missing closing brace }, bracket ], or quote ".';
  }
  if (lower.includes('property name')) {
    return 'Object keys must be wrapped in double quotes (e.g. "key": value).';
  }
  return 'Check the highlighted line and column for missing commas, unescaped quotes, or mismatched brackets.';
}

function findDuplicateKeys(raw: string): ValidationIssue[] {
  const warnings: ValidationIssue[] = [];
  const stack: Set<string>[] = [];
  const lines = raw.split(/\r\n|\r|\n/);

  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (line.includes('{')) stack.push(new Set());
    const keyMatch = line.match(/^\s*"([^"\\]+)"\s*:/);
    if (keyMatch && stack.length > 0) {
      const current = stack[stack.length - 1];
      const key = keyMatch[1];
      if (current.has(key)) {
        warnings.push({
          severity: 'warning',
          line: idx + 1,
          column: line.indexOf(`"${key}"`) + 1,
          message: `Duplicate key "${key}" detected in object`,
          hint: 'Duplicate keys are valid under loose parsers, but the last value silently overwrites earlier ones.',
        });
      } else {
        current.add(key);
      }
    }
    if (line.includes('}')) stack.pop();
  }
  return warnings.slice(0, 10);
}

export function escapeJsonString(
  raw: string,
  mode: 'json' | 'sql' | 'env'
): string {
  if (!raw) return '';
  if (mode === 'sql') {
    const compact = tryCompact(raw);
    return `'${compact.replace(/'/g, "''")}'`;
  }
  if (mode === 'env') {
    const compact = tryCompact(raw);
    return `'${compact.replace(/'/g, `'\\''`)}'`;
  }
  return JSON.stringify(raw);
}

export function unescapeJsonString(raw: string): { output: string; error?: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { output: '' };
  try {
    // If wrapped in quotes, parse directly
    if (
      (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'"))
    ) {
      const normalized = trimmed.startsWith("'")
        ? `"${trimmed.slice(1, -1).replace(/\\'/g, "'").replace(/"/g, '\\"')}"`
        : trimmed;
      const once = JSON.parse(normalized);
      if (typeof once === 'string') {
        try {
          return { output: JSON.stringify(JSON.parse(once), null, 2) };
        } catch {
          return { output: once };
        }
      }
      return { output: JSON.stringify(once, null, 2) };
    }
    // Otherwise wrap in quotes and unescape
    const unescaped = JSON.parse(`"${trimmed.replace(/(?<!\\)"/g, '\\"')}"`);
    try {
      return { output: JSON.stringify(JSON.parse(unescaped), null, 2) };
    } catch {
      return { output: unescaped };
    }
  } catch (err) {
    return {
      output: '',
      error: err instanceof Error ? err.message : 'Could not unescape input string',
    };
  }
}

function tryCompact(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw));
  } catch {
    return raw;
  }
}
