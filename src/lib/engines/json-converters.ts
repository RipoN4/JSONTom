import yaml from 'js-yaml';
import Papa from 'papaparse';

/* ---------------- JSON <-> YAML ---------------- */

export function jsonToYaml(
  raw: string,
  options: { indent: number; sortKeys: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const out = yaml.dump(parsed, {
      indent: options.indent,
      sortKeys: options.sortKeys,
      lineWidth: 120,
      noRefs: true,
    });
    return { output: out };
  } catch (err) {
    return {
      output: '',
      error: err instanceof Error ? err.message : 'Invalid JSON input',
    };
  }
}

export function yamlToJson(
  raw: string,
  indent = 2
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = yaml.load(raw);
    return { output: JSON.stringify(parsed, null, indent) };
  } catch (err) {
    return {
      output: '',
      error: err instanceof Error ? err.message : 'Invalid YAML input',
    };
  }
}

/* ---------------- JSON <-> CSV / TSV ---------------- */

function flattenRecord(
  obj: Record<string, unknown>,
  prefix = '',
  out: Record<string, unknown> = {}
): Record<string, unknown> {
  for (const [key, val] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (val !== null && typeof val === 'object' && !Array.isArray(val)) {
      flattenRecord(val as Record<string, unknown>, fullKey, out);
    } else if (Array.isArray(val)) {
      out[fullKey] = JSON.stringify(val);
    } else {
      out[fullKey] = val ?? '';
    }
  }
  return out;
}

export function jsonToCsv(
  raw: string,
  options: { delimiter: ',' | '\t' | ';'; flatten: boolean }
): { output: string; rowCount: number; error?: string } {
  if (!raw.trim()) return { output: '', rowCount: 0 };
  try {
    const parsed = JSON.parse(raw);
    const rows = Array.isArray(parsed) ? parsed : [parsed];
    if (rows.length === 0) return { output: '', rowCount: 0 };

    const normalized = rows.map((row) => {
      if (row !== null && typeof row === 'object' && !Array.isArray(row)) {
        return options.flatten
          ? flattenRecord(row as Record<string, unknown>)
          : Object.fromEntries(
              Object.entries(row as Record<string, unknown>).map(([k, v]) => [
                k,
                v !== null && typeof v === 'object' ? JSON.stringify(v) : v ?? '',
              ])
            );
      }
      return { value: row };
    });

    const csv = Papa.unparse(normalized, {
      delimiter: options.delimiter,
      newline: '\n',
    });
    return { output: csv, rowCount: normalized.length };
  } catch (err) {
    return {
      output: '',
      rowCount: 0,
      error: err instanceof Error ? err.message : 'Invalid JSON input',
    };
  }
}

export function csvToJson(
  raw: string,
  options: { dynamicTyping: boolean; delimiter: '' | ',' | '\t' | ';' }
): { output: string; rowCount: number; error?: string } {
  if (!raw.trim()) return { output: '', rowCount: 0 };
  const result = Papa.parse<Record<string, unknown>>(raw.trim(), {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: options.dynamicTyping,
    delimiter: options.delimiter || undefined,
  });

  if (result.errors.length > 0 && result.data.length === 0) {
    return {
      output: '',
      rowCount: 0,
      error: result.errors[0].message,
    };
  }

  return {
    output: JSON.stringify(result.data, null, 2),
    rowCount: result.data.length,
  };
}

/* ---------------- JSON -> TypeScript ---------------- */

export interface TsGenOptions {
  rootName: string;
  style: 'interface' | 'type';
  exportTypes: boolean;
  readonlyProps: boolean;
}

export function jsonToTypeScript(
  raw: string,
  options: TsGenOptions
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const definitions: string[] = [];
    const usedNames = new Set<string>();

    const rootName = sanitizeTypeName(options.rootName || 'Root');
    const rootType = inferType(parsed, rootName, definitions, usedNames, options);

    // If root wasn't emitted as a named interface/type (e.g. array or primitive), emit alias
    const hasRootDef = usedNames.has(rootName);
    if (!hasRootDef) {
      const exp = options.exportTypes ? 'export ' : '';
      definitions.unshift(`${exp}type ${rootName} = ${rootType};`);
    }

    return { output: definitions.join('\n\n') };
  } catch (err) {
    return {
      output: '',
      error: err instanceof Error ? err.message : 'Invalid JSON input',
    };
  }
}

function sanitizeTypeName(name: string): string {
  const cleaned = name
    .replace(/[^a-zA-Z0-9_]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  if (!cleaned) return 'Item';
  return /^\d/.test(cleaned) ? `T${cleaned}` : cleaned;
}

function uniqueTypeName(base: string, used: Set<string>): string {
  let candidate = sanitizeTypeName(base);
  let i = 2;
  while (used.has(candidate)) {
    candidate = `${sanitizeTypeName(base)}${i++}`;
  }
  used.add(candidate);
  return candidate;
}

function formatPropKey(key: string): string {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(key) ? key : JSON.stringify(key);
}

function inferType(
  value: unknown,
  suggestedName: string,
  defs: string[],
  used: Set<string>,
  opts: TsGenOptions
): string {
  if (value === null) return 'null';
  if (typeof value === 'string') return 'string';
  if (typeof value === 'number') return 'number';
  if (typeof value === 'boolean') return 'boolean';

  if (Array.isArray(value)) {
    if (value.length === 0) return 'unknown[]';
    // Check if array of plain objects -> merge keys & mark missing keys optional
    const allObjects = value.every(
      (item) => item !== null && typeof item === 'object' && !Array.isArray(item)
    );
    if (allObjects) {
      const singular = suggestedName.endsWith('s') && suggestedName.length > 2
        ? suggestedName.slice(0, -1)
        : `${suggestedName}Item`;
      const name = uniqueTypeName(singular, used);
      const merged = mergeObjectShapes(value as Record<string, unknown>[]);
      emitObjectDefinition(name, merged, defs, used, opts);
      return `${name}[]`;
    }

    const elemTypes = Array.from(
      new Set(
        value.map((item) => inferType(item, `${suggestedName}Item`, defs, used, opts))
      )
    );
    if (elemTypes.length === 1) return `${elemTypes[0]}[]`;
    return `(${elemTypes.join(' | ')})[]`;
  }

  if (typeof value === 'object') {
    const name = uniqueTypeName(suggestedName, used);
    const shape = mergeObjectShapes([value as Record<string, unknown>]);
    emitObjectDefinition(name, shape, defs, used, opts);
    return name;
  }

  return 'unknown';
}

interface MergedField {
  values: unknown[];
  optional: boolean;
}

function mergeObjectShapes(
  objects: Record<string, unknown>[]
): Map<string, MergedField> {
  const map = new Map<string, MergedField>();
  const total = objects.length;

  for (const obj of objects) {
    for (const [k, v] of Object.entries(obj)) {
      const entry = map.get(k);
      if (entry) {
        entry.values.push(v);
      } else {
        map.set(k, { values: [v], optional: false });
      }
    }
  }

  for (const field of map.values()) {
    if (field.values.length < total) {
      field.optional = true;
    }
  }
  return map;
}

function emitObjectDefinition(
  name: string,
  fields: Map<string, MergedField>,
  defs: string[],
  used: Set<string>,
  opts: TsGenOptions
): void {
  const exp = opts.exportTypes ? 'export ' : '';
  const ro = opts.readonlyProps ? 'readonly ' : '';
  const lines: string[] = [];

  for (const [key, field] of fields.entries()) {
    const types = Array.from(
      new Set(
        field.values.map((v) =>
          inferType(v, sanitizeTypeName(key), defs, used, opts)
        )
      )
    );
    const typeExpr = types.join(' | ');
    const optMark = field.optional ? '?' : '';
    lines.push(`  ${ro}${formatPropKey(key)}${optMark}: ${typeExpr};`);
  }

  const body = lines.length > 0 ? `{\n${lines.join('\n')}\n}` : '{}';
  const def =
    opts.style === 'interface'
      ? `${exp}interface ${name} ${body}`
      : `${exp}type ${name} = ${body};`;

  defs.unshift(def);
}
