function toPascal(str: string): string {
  const cleaned = str
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
  if (!cleaned) return 'Item';
  return /^\d/.test(cleaned) ? `T${cleaned}` : cleaned;
}

function toSnake(str: string): string {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toLowerCase() || 'field';
}

function toCamel(str: string): string {
  const p = toPascal(str);
  return p.charAt(0).toLowerCase() + p.slice(1);
}

function uniqueName(base: string, used: Set<string>): string {
  let name = toPascal(base);
  let i = 2;
  while (used.has(name)) name = `${toPascal(base)}${i++}`;
  used.add(name);
  return name;
}

function singularize(name: string): string {
  if (name.endsWith('ies') && name.length > 4) return `${name.slice(0, -3)}y`;
  if (name.endsWith('s') && name.length > 2) return name.slice(0, -1);
  return `${name}Item`;
}

/* ---------------- JSON -> Zod / Valibot / Yup ---------------- */

export function jsonToSchemaCode(
  raw: string,
  options: { lib: 'zod' | 'valibot' | 'yup'; rootName: string }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const name = toCamel(options.rootName || 'schema') + 'Schema';
    const body = emitValidationExpr(parsed, options.lib, 0);
    const importLine =
      options.lib === 'zod'
        ? `import { z } from 'zod';\n\n`
        : options.lib === 'valibot'
          ? `import * as v from 'valibot';\n\n`
          : `import * as yup from 'yup';\n\n`;
    const typeLine =
      options.lib === 'zod'
        ? `\n\nexport type ${toPascal(options.rootName || 'Root')} = z.infer<typeof ${name}>;`
        : options.lib === 'valibot'
          ? `\n\nexport type ${toPascal(options.rootName || 'Root')} = v.InferOutput<typeof ${name}>;`
          : `\n\nexport type ${toPascal(options.rootName || 'Root')} = yup.InferType<typeof ${name}>;`;
    return { output: `${importLine}export const ${name} = ${body};${typeLine}` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function emitValidationExpr(val: unknown, lib: 'zod' | 'valibot' | 'yup', depth: number): string {
  const pad = '  '.repeat(depth);
  const inner = '  '.repeat(depth + 1);
  const p = lib === 'zod' ? 'z' : lib === 'valibot' ? 'v' : 'yup';

  if (val === null) return lib === 'yup' ? 'yup.mixed().nullable()' : `${p}.null()`;
  if (typeof val === 'string') return `${p}.string()`;
  if (typeof val === 'number') return `${p}.number()`;
  if (typeof val === 'boolean') return `${p}.boolean()`;

  if (Array.isArray(val)) {
    const elem = val.length > 0 ? emitValidationExpr(val[0], lib, depth) : lib === 'yup' ? 'yup.mixed()' : `${p}.unknown()`;
    return `${p}.array(${elem})`;
  }

  if (typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return `${p}.object({})`;
    const props = entries.map(([k, v]) => {
      const key = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
      return `${inner}${key}: ${emitValidationExpr(v, lib, depth + 1)},`;
    });
    return `${p}.object({\n${props.join('\n')}\n${pad}})`;
  }
  return lib === 'yup' ? 'yup.mixed()' : `${p}.unknown()`;
}

/* ---------------- JSON -> Go Structs ---------------- */

export function jsonToGo(
  raw: string,
  options: { rootName: string; omitempty: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'Root');
    const rootType = goType(parsed, root, defs, used, options.omitempty);
    if (!used.has(root)) defs.unshift(`type ${root} ${rootType}`);
    return { output: defs.join('\n\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function goType(
  val: unknown,
  hint: string,
  defs: string[],
  used: Set<string>,
  omitempty: boolean
): string {
  if (val === null) return 'any';
  if (typeof val === 'string') return 'string';
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'int64' : 'float64';
  if (Array.isArray(val)) {
    if (val.length === 0) return '[]any';
    return `[]${goType(val[0], singularize(hint), defs, used, omitempty)}`;
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const entries = Object.entries(val as Record<string, unknown>);
    const lines = entries.map(([k, v]) => {
      const fieldName = toPascal(k);
      const t = goType(v, fieldName, defs, used, omitempty);
      const tag = omitempty ? `${k},omitempty` : k;
      return `\t${fieldName} ${t} \`json:"${tag}"\``;
    });
    defs.unshift(`type ${name} struct {\n${lines.join('\n')}\n}`);
    return name;
  }
  return 'any';
}

/* ---------------- JSON -> Rust Serde ---------------- */

export function jsonToRust(
  raw: string,
  options: { rootName: string; deriveDefault: boolean }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'Root');
    const rootType = rustType(parsed, root, defs, used, options.deriveDefault);
    if (!used.has(root)) defs.unshift(`pub type ${root} = ${rootType};`);
    return { output: `use serde::{Deserialize, Serialize};\n\n${defs.join('\n\n')}` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function rustType(
  val: unknown,
  hint: string,
  defs: string[],
  used: Set<string>,
  deriveDefault: boolean
): string {
  if (val === null) return 'Option<serde_json::Value>';
  if (typeof val === 'string') return 'String';
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'i64' : 'f64';
  if (Array.isArray(val)) {
    if (val.length === 0) return 'Vec<serde_json::Value>';
    return `Vec<${rustType(val[0], singularize(hint), defs, used, deriveDefault)}>`;
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const derives = deriveDefault
      ? '#[derive(Debug, Clone, Default, Serialize, Deserialize)]'
      : '#[derive(Debug, Clone, Serialize, Deserialize)]';
    const lines = Object.entries(val as Record<string, unknown>).map(([k, v]) => {
      const snake = toSnake(k);
      const t = rustType(v, toPascal(k), defs, used, deriveDefault);
      const rename = snake !== k ? `    #[serde(rename = "${k}")]\n` : '';
      return `${rename}    pub ${snake}: ${t},`;
    });
    defs.unshift(`${derives}\npub struct ${name} {\n${lines.join('\n')}\n}`);
    return name;
  }
  return 'serde_json::Value';
}

/* ---------------- JSON -> Python (Pydantic / Dataclass) ---------------- */

export function jsonToPython(
  raw: string,
  options: { rootName: string; style: 'pydantic' | 'dataclass' }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'Root');
    pyType(parsed, root, defs, used, options.style);
    const header =
      options.style === 'pydantic'
        ? `from typing import Any, Optional\nfrom pydantic import BaseModel\n\n`
        : `from dataclasses import dataclass\nfrom typing import Any, Optional\n\n`;
    return { output: `${header}${defs.join('\n\n')}` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function pyType(
  val: unknown,
  hint: string,
  defs: string[],
  used: Set<string>,
  style: 'pydantic' | 'dataclass'
): string {
  if (val === null) return 'Optional[Any]';
  if (typeof val === 'string') return 'str';
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'int' : 'float';
  if (Array.isArray(val)) {
    if (val.length === 0) return 'list[Any]';
    return `list[${pyType(val[0], singularize(hint), defs, used, style)}]`;
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const entries = Object.entries(val as Record<string, unknown>);
    const lines = entries.length
      ? entries.map(([k, v]) => `    ${toSnake(k)}: ${pyType(v, toPascal(k), defs, used, style)}`)
      : ['    pass'];
    const def =
      style === 'pydantic'
        ? `class ${name}(BaseModel):\n${lines.join('\n')}`
        : `@dataclass\nclass ${name}:\n${lines.join('\n')}`;
    defs.push(def);
    return name;
  }
  return 'Any';
}

/* ---------------- JSON -> Java / Kotlin / C# ---------------- */

export function jsonToJvmCsharp(
  raw: string,
  options: { lang: 'java' | 'kotlin' | 'csharp'; rootName: string }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'Root');
    jvmType(parsed, root, defs, used, options.lang);
    return { output: defs.join('\n\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function jvmType(
  val: unknown,
  hint: string,
  defs: string[],
  used: Set<string>,
  lang: 'java' | 'kotlin' | 'csharp'
): string {
  if (val === null) return lang === 'java' ? 'Object' : lang === 'kotlin' ? 'Any?' : 'object?';
  if (typeof val === 'string') return lang === 'csharp' ? 'string' : 'String';
  if (typeof val === 'boolean') return lang === 'java' ? 'boolean' : lang === 'kotlin' ? 'Boolean' : 'bool';
  if (typeof val === 'number') {
    if (Number.isInteger(val)) return lang === 'java' ? 'long' : lang === 'kotlin' ? 'Long' : 'long';
    return lang === 'kotlin' ? 'Double' : 'double';
  }
  if (Array.isArray(val)) {
    const inner = val.length > 0 ? jvmType(val[0], singularize(hint), defs, used, lang) : lang === 'csharp' ? 'object' : 'Object';
    return `List<${inner}>`;
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const entries = Object.entries(val as Record<string, unknown>);
    if (lang === 'java') {
      const fields = entries.map(([k, v]) => `    ${jvmType(v, toPascal(k), defs, used, lang)} ${toCamel(k)}`);
      defs.unshift(`public record ${name}(\n${fields.join(',\n')}\n) {}`);
    } else if (lang === 'kotlin') {
      const fields = entries.map(([k, v]) => `    val ${toCamel(k)}: ${jvmType(v, toPascal(k), defs, used, lang)}`);
      defs.unshift(`data class ${name}(\n${fields.join(',\n')}\n)`);
    } else {
      const fields = entries.map(([k, v]) => {
        const prop = toPascal(k);
        const t = jvmType(v, prop, defs, used, lang);
        return `    [JsonPropertyName("${k}")]\n    public ${t} ${prop} { get; init; }`;
      });
      defs.unshift(`public record ${name}\n{\n${fields.join('\n')}\n}`);
    }
    return name;
  }
  return 'Object';
}

/* ---------------- JSON -> GraphQL SDL ---------------- */

export function jsonToGraphql(
  raw: string,
  options: { rootName: string; nonNull: boolean; kind: 'type' | 'input' }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'Root');
    gqlType(parsed, root, defs, used, options.nonNull, options.kind);
    return { output: defs.join('\n\n') };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function gqlType(
  val: unknown,
  hint: string,
  defs: string[],
  used: Set<string>,
  nonNull: boolean,
  kind: 'type' | 'input'
): string {
  const bang = nonNull ? '!' : '';
  if (val === null) return 'String';
  if (typeof val === 'string') return `String${bang}`;
  if (typeof val === 'boolean') return `Boolean${bang}`;
  if (typeof val === 'number') return `${Number.isInteger(val) ? 'Int' : 'Float'}${bang}`;
  if (Array.isArray(val)) {
    const inner = val.length > 0 ? gqlType(val[0], singularize(hint), defs, used, nonNull, kind) : 'String';
    return `[${inner}]${bang}`;
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const lines = Object.entries(val as Record<string, unknown>).map(([k, v]) => {
      const t = gqlType(v, toPascal(k), defs, used, nonNull, kind);
      return `  ${k}: ${t}`;
    });
    defs.unshift(`${kind} ${name} {\n${lines.join('\n')}\n}`);
    return `${name}${bang}`;
  }
  return 'String';
}

/* ---------------- JSON -> Protobuf (.proto) ---------------- */

export function jsonToProtobuf(
  raw: string,
  options: { rootName: string; packageName: string }
): { output: string; error?: string } {
  if (!raw.trim()) return { output: '' };
  try {
    const parsed = JSON.parse(raw);
    const defs: string[] = [];
    const used = new Set<string>();
    const root = toPascal(options.rootName || 'Root');
    protoType(parsed, root, defs, used);
    const pkg = options.packageName.trim() ? `package ${options.packageName.trim()};\n\n` : '';
    return { output: `syntax = "proto3";\n\n${pkg}${defs.join('\n\n')}` };
  } catch (err) {
    return { output: '', error: err instanceof Error ? err.message : 'Invalid JSON input' };
  }
}

function protoType(
  val: unknown,
  hint: string,
  defs: string[],
  used: Set<string>
): string {
  if (val === null) return 'string';
  if (typeof val === 'string') return 'string';
  if (typeof val === 'boolean') return 'bool';
  if (typeof val === 'number') return Number.isInteger(val) ? 'int64' : 'double';
  if (Array.isArray(val)) {
    const inner = val.length > 0 ? protoType(val[0], singularize(hint), defs, used) : 'string';
    return `repeated ${inner}`;
  }
  if (typeof val === 'object') {
    const name = uniqueName(hint, used);
    const lines = Object.entries(val as Record<string, unknown>).map(([k, v], idx) => {
      const t = protoType(v, toPascal(k), defs, used);
      return `  ${t} ${toSnake(k)} = ${idx + 1};`;
    });
    defs.unshift(`message ${name} {\n${lines.join('\n')}\n}`);
    return name;
  }
  return 'string';
}
